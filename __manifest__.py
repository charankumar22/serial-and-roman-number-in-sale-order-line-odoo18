{
    "name": "Sale Order Line Serial number",
    "version": '18.0',
    "author": 'Charan',
    "license": 'OPL-1',
    "installable": True,
    "application": True,
    "depends":['sale','sale_management'],
    "data":
        [
            'views/sale_order_line_serial_view.xml',
            'views/sale_order_report_inherit.xml',

        ],
    "assets":{
        'web.assets_backend': [
            'sale_order_line_serial/static/src/js/sale_order_serial.js',
        ]
    }
}