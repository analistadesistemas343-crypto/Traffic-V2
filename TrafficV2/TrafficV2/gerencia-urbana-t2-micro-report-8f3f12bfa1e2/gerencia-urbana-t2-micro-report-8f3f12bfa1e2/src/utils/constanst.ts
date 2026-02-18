export const statesSubpoena = {
    1: 'Creado',
    2: 'Por Certificar',
    3: 'Certificado',
    4: 'Rechazado',
    5: 'Emitido',
}


export const infractionsCode = {
    1: 'D02',
    2: 'C35',
}

export const rejectedStatus = {
    1: 'La placa no es legible',
    2: 'No corresponde multa',
    3: 'Comparendo rechazado por estar en la lista blanca (Excepciones).',
    4: 'Comparendo rechazado por no tener infractor (RUNT).',
    5: 'Comparendo rechazado debido a no cumple el porcentaje minimo de precision.',
    6: 'Comparendo rechazado debido a que no se detecto la placa.',
    7: 'POLICIA',
    8: 'AMBULANCIA',
    9: 'Comparendo rechazado debido a que no supera el intervalo de dias para generar otro del mismo tipo.',
    10: 'PLACA VELEZOLANA',
    11: 'NO HAY CONSULTA RUNT',
    12: 'Rechazado por pruebas Admin',
    13: 'PROPIETARIO INDETERMINADO',
    14: 'No hay evidencia suficiente (vídeo)',
    15: 'política de más de 1 infracción',
    16: 'Error en digitación',
    17: 'IMÁGENES MUY OSCURAS',
    18: 'OFICIAL',
    19: 'CAMBIO DE DIRECCIÓN EN EL RADAR',
    20: 'NO GENERA PDF (PROBLEMAS RUNT)',
    21: 'No genera PDF (error información Runt)',
    22: 'COMPARENDOS MEDIDA CAUTELAR',
    23: 'Error al hacer la petición a Movilixa',
    null: 'NO REGISTRA'
}

export const  parameters = {
    "radio_de_accion": [
        {
            "id": 1,
            "description": "Municipal",
            "simit_id": 2
        },
        {
            "id": 2,
            "description": "Nacional",
            "simit_id": 1
        },
        {
            "id": 3,
            "description": "Metropolitano",
            "simit_id": 2
        },
        {
            "id": 4,
            "description": "Distrital",
            "simit_id": 2
        }
    ],
    "tipo_de_infractor": [
        {
            "id": 1,
            "description": "Conductor",
            "simit_id": 1
        }
    ],
    "transporte_de_pasajeros": [
        {
            "id": 1,
            "description": "Individual",
            "simit_id": 2
        },
        {
            "id": 2,
            "description": "Colectivo",
            "simit_id": 1
        },
        {
            "id": 3,
            "description": "Masivo",
            "simit_id": 3
        },
        {
            "id": 4,
            "description": "Especial",
            "simit_id": 1
        },
        {
            "id": 5,
            "description": "Por Carretera",
            "simit_id": 1
        },
        {
            "id": 6,
            "description": "Mixto",
            "simit_id": 1
        },
        {
            "id": 7,
            "description": "Especial Doble Camilla",
            "simit_id": 1
        }
    ],
    "clase_de_servicio": [
        {
            "id": 0,
            "description": "Sin clase servicio",
            "pdf_id":"pdf",
            "simit_id": null
        },
        {
            "id": 1,
            "description": "Particular",
            "pdf_id": 3,
            "simit_id": 3
        },
        {
            "id": 2,
            "description": "Publico",
            "pdf_id": 4,
            "simit_id": 2
        },
        {
            "id": 3,
            "description": "Diplomatico",
            "pdf_id": 1,
            "simit_id": 5
        },
        {
            "id": 4,
            "description": "Oficial",
            "pdf_id": 2,
            "simit_id": 1
        },
        {
            "id": 5,
            "description": "Otros",
            "pdf_id":"pdf",
            "simit_id": 4
        },
        {
            "id": 6,
            "description": "Especial",
            "pdf_id":"pdf",
            "simit_id": 3
        },
        {
            "id": 7,
            "description": "EspecialRNMA",
            "pdf_id":"pdf",
            "simit_id": 3
        }
    ],
    "modalidad_de_transporte": [
        {
            "id": 0,
            "description": "Sin modalidad",
            "simit_id": null
        },
        {
            "id": 1,
            "description": "Pasajeros",
            "simit_id": 1
        },
        {
            "id": 2,
            "description": "Carga",
            "simit_id": 3
        },
        {
            "id": 3,
            "description": "Mixto",
            "simit_id": 2
        },
        {
            "id": 4,
            "description": "Especiales",
            "simit_id": 1
        }
    ],
    "tipo_de_vehiculo": [
        {
            "id": 0,
            "description": "Sin tipo vehiculo",
            "id_pdf":"0",
            "simit_id": 0
        },
        {
            "id": 1,
            "description": "Automovil",
            "id_pdf":3,
            "simit_id": 1
        },
        {
            "id": 2,
            "description": "Bus",
            "id_pdf":8,
            "simit_id": 2
        },
        {
            "id": 3,
            "description": "Buseta",
            "id_pdf":7,
            "simit_id": 3
        },
        {
            "id": 4,
            "description": "Camion",
            "id_pdf":9,
            "simit_id": 4
        },
        {
            "id": 5,
            "description": "Camioneta",
            "id_pdf":5,

            "simit_id": 5
        },
        {
            "id": 6,
            "description": "Campero",
            "id_pdf":4,
            "simit_id": 6
        },
        {
            "id": 7,
            "description": "Microbus",
            "id_pdf":6,
            "simit_id": 7
        },
        {
            "id": 8,
            "description": "Tractocamion",
            "id_pdf":11,

            "simit_id": 8
        },
        {
            "id": 9,
            "description": "Camioneta DC",
            "id_pdf":"",

            "simit_id": 9
        },
        {
            "id": 10,
            "description": "Motocicleta",
            "id_pdf":14,

            "simit_id": 10
        },
        {
            "id": 11,
            "description": "Maq. Agricola",
            "id_pdf":"",

            "simit_id": 11
        },
        {
            "id": 12,
            "description": "Maq.Industrial",
            "id_pdf":"",

            "simit_id": 12
        },
        {
            "id": 13,
            "description": "Bicicleta",
            "id_pdf":1,
            "simit_id": 13
        },
        {
            "id": 14,
            "description": "Motocarro",
            "id_pdf":13,

            "simit_id": 14
        },
        {
            "id": 15,
            "description": "Traccion Animal",
            "id_pdf":2,
            "simit_id": 15
        },
        {
            "id": 17,
            "description": "Mototriciclo",
            "id_pdf":12,
            "simit_id": 17
        },
        {
            "id": 19,
            "description": "Cuatrimoto",
            "id_pdf":15,

            "simit_id": 19
        },
        {
            "id": 24,
            "description": "Remolque",
            "id_pdf":16,

            "simit_id": 24
        },
        {
            "id": 25,
            "description": "Taladro Perforacion pozo petrolero",
            "id_pdf":"",

            "simit_id": 25
        },
        {
            "id": 41,
            "description": "Semiremolque",
            "id_pdf":"",

            "simit_id": 41
        },
        {
            "id": 42,
            "description": "Volqueta",
            "id_pdf":10,
            "simit_id": 42
        },
        {
            "id": 43,
            "description": "sin clase",
            "id_pdf":"",

            "simit_id": 43
        },
        {
            "id": 45,
            "description": "Manipulador Telescopio",
            "id_pdf":"",

            "simit_id": 45
        },
        {
            "id": 50,
            "description": "Abonado",
            "id_pdf":"",

            "simit_id": 50
        },
        {
            "id": 51,
            "description": "Cortadora",
            "id_pdf":"",

            "simit_id": 51
        },
        {
            "id": 52,
            "description": "Fumigadora",
            "id_pdf":"",

            "simit_id": 52
        },
        {
            "id": 53,
            "description": "Minicargador",
            "id_pdf":"",

            "simit_id": 53
        },
        {
            "id": 54,
            "description": "Prensa Hidraulica",
            "id_pdf":"",

            "simit_id": 54
        },
        {
            "id": 55,
            "description": "Excavadora",
            "id_pdf":"",

            "simit_id": 55
        },
        {
            "id": 56,
            "description": "Trituradora",
            "id_pdf":"",

            "simit_id": 56
        },
        {
            "id": 57,
            "description": "Fertilizadora",
            "id_pdf":"",

            "simit_id": 57
        },
        {
            "id": 58,
            "description": "Cargadora Frontal",
            "id_pdf":"",

            "simit_id": 58
        },
        {
            "id": 59,
            "description": "Tractor",
            "id_pdf":"",

            "simit_id": 59
        },
        {
            "id": 60,
            "description": "Grua",
            "id_pdf":"",

            "simit_id": 60
        },
        {
            "id": 61,
            "description": "Aplanadora",
            "id_pdf":"",

            "simit_id": 61
        },
        {
            "id": 62,
            "description": "Cosechadora",
            "id_pdf":"",

            "simit_id": 62
        },
        {
            "id": 63,
            "description": "Camion Cisterna",
            "id_pdf":"",

            "simit_id": 63
        },
        {
            "id": 64,
            "description": "Carretilla Elevadora",
            "id_pdf":"",

            "simit_id": 64
        },
        {
            "id": 65,
            "description": "Camion Carga Externa",
            "id_pdf":"",

            "simit_id": 65
        },
        {
            "id": 66,
            "description": "Compactadora",
            "id_pdf":"",

            "simit_id": 66
        },
        {
            "id": 67,
            "description": "Vibrocompactadora",
            "id_pdf":"",

            "simit_id": 67
        },
        {
            "id": 68,
            "description": "Dumper (Volqueta Articulada)",
            "id_pdf":"",

            "simit_id": 68
        },
        {
            "id": 69,
            "description": "Montacargas",
            "id_pdf":"",

            "simit_id": 69
        },
        {
            "id": 70,
            "description": "Motoniveladora",
            "id_pdf":"",

            "simit_id": 70
        },
        {
            "id": 71,
            "description": "Buldozer",
            "id_pdf":"",

            "simit_id": 71
        },
        {
            "id": 72,
            "description": "Fenicher",
            "id_pdf":"",

            "simit_id": 72
        },
        {
            "id": 73,
            "description": "Fresadora",
            "id_pdf":"",

            "simit_id": 73
        },
        {
            "id": 74,
            "description": "Retroexcavadora",
            "id_pdf":"",

            "simit_id": 74
        },
        {
            "id": 160,
            "description": "Maq .Construccion o Minera",
            "id_pdf":"",

            "simit_id": 160
        },
        {
            "id": 161,
            "description": "MotoElevadora",
            "id_pdf":"",

            "simit_id": 161
        },
        {
            "id": 162,
            "description": "MontoElevadora",
            "id_pdf":"",

            "simit_id": 162
        },
        {
            "id": 163,
            "description": "Troqueadora",
            "id_pdf":"",

            "simit_id": 163
        }
    ]
}