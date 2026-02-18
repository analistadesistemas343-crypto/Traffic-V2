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
}

// export const transformData = {
//     ''
// }