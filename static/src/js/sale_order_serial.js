/** @odoo-module **/

import { patch } from "@web/core/utils/patch";
import { ListRenderer } from "@web/views/list/list_renderer";
import { onMounted, onPatched, onWillUnmount } from "@odoo/owl";

function intToRoman(num) {
    const values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    const symbols = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"];
    let result = "";

    for (let index = 0; index < values.length; index++) {
        while (num >= values[index]) {
            result += symbols[index];
            num -= values[index];
        }
    }

    return result;
}

function getRecordKey(record) {
    return record?.id !== undefined && record?.id !== null ? String(record.id) : null;
}

function getDisplayType(record, row) {
    const recordType = record?.data?.display_type;
    if (recordType) {
        return recordType;
    }
    if (row.classList.contains("o_is_section")) {
        return "line_section";
    }
    if (row.classList.contains("o_is_note")) {
        return "line_note";
    }
    return false;
}

function updateSectionCell(row, serial) {
    const cell = row.querySelector("td.o_section_and_note_text_cell, td[colspan]");
    if (!cell) {
        return;
    }

    cell.querySelectorAll(".o_serial_roman").forEach((element) => element.remove());
    if (!serial) {
        return;
    }

    const prefix = document.createElement("span");
    prefix.className = "o_serial_roman";
    prefix.style.cssText = "font-weight:700; margin-right:6px; display:inline;";
    prefix.textContent = `${serial}.`;
    cell.prepend(prefix);
}

function toggleSectionSerialCell(row, serialCell, isSection) {
    if (!serialCell) {
        return;
    }

    if (isSection) {
        // Keep section numbering inline with the section title instead of a separate S.No cell.
        serialCell.textContent = "";
        serialCell.style.display = "none";
    } else {
        serialCell.style.display = "";
    }
}

patch(ListRenderer.prototype, {
    setup() {
        super.setup(...arguments);

        const model = this.props.list?.resModel || this.props.list?.model?.config?.resModel;
        if (model !== "sale.order.line") {
            return;
        }

        let observer;
        let observerTarget = null;
        let scheduled = false;

        const getRoot = () =>
            this.el || this.__owl__?.bdom?.el || document.querySelector(".o_field_one2many .o_list_renderer");

        const getRecordMap = () => {
            const map = new Map();
            for (const record of this.props.list?.records || []) {
                const key = getRecordKey(record);
                if (key) {
                    map.set(key, record);
                }
            }
            return map;
        };

        const injectSerials = () => {
            scheduled = false;

            const tbody = getRoot()?.querySelector("tbody");
            if (!tbody) {
                return;
            }

            const recordMap = getRecordMap();
            let sectionCounter = 0;
            let productCounter = 0;

            for (const row of tbody.querySelectorAll("tr.o_data_row")) {
                const record = recordMap.get(row.dataset.id || "");
                const displayType = getDisplayType(record, row);
                const isSection = displayType === "line_section";
                let serial = "";

                if (isSection) {
                    sectionCounter += 1;
                    productCounter = 0;
                    serial = intToRoman(sectionCounter);
                } else if (displayType !== "line_note") {
                    productCounter += 1;
                    serial = String(productCounter);
                }

                const serialCell = row.querySelector("[name='line_serial_number']");
                toggleSectionSerialCell(row, serialCell, isSection);
                if (serialCell && !isSection && serialCell.textContent.trim() !== serial) {
                    serialCell.textContent = serial;
                }

                if (isSection) {
                    updateSectionCell(row, serial);
                }
            }
        };

        const scheduleInject = () => {
            if (scheduled) {
                return;
            }
            scheduled = true;
            requestAnimationFrame(injectSerials);
        };

        const attachObserver = () => {
            const tbody = getRoot()?.querySelector("tbody");
            if (!tbody || observerTarget === tbody) {
                return;
            }

            observer?.disconnect();
            observer = new MutationObserver(() => scheduleInject());
            observer.observe(tbody, { childList: true });
            observerTarget = tbody;
        };

        onMounted(() => {
            attachObserver();
            scheduleInject();
        });

        onPatched(() => {
            attachObserver();
            scheduleInject();
        });

        onWillUnmount(() => {
            observer?.disconnect();
            observerTarget = null;
        });
    },
});

