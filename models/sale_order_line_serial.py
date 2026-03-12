from odoo import models, fields, api


def int_to_roman(num):
    val  = [1000,900,500,400,100,90,50,40,10,9,5,4,1]
    syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I']
    result = ''
    for i in range(len(val)):
        while num >= val[i]:
            result += syms[i]
            num -= val[i]
    return result


class SaleOrderLine(models.Model):
    _inherit = 'sale.order.line'

    line_serial_number = fields.Char(
        string='S.no',
        compute='_compute_line_serial_number',
        store=False
    )

    @api.depends('order_id.order_line.sequence', 'order_id.order_line.display_type')
    def _compute_line_serial_number(self):
            
        for order in self.mapped('order_id'):

            section_counter = 0
            product_counter = 0

            for line in order.order_line.sorted('sequence'):

                if line.display_type == 'line_section':
                    section_counter += 1
                    product_counter = 0
                    line.line_serial_number = int_to_roman(section_counter)

                elif line.display_type == 'line_note':
                    line.line_serial_number = ''

                else:
                    product_counter += 1
                    line.line_serial_number = str(product_counter)
