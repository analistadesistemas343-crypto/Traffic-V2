import { IsArray, IsNumber, IsObject, IsString } from "class-validator";
import { Inforinfractor, InfoVehicle } from '../interfaces/IMoviliza.interface';

export class CreateMovilizaDto {

    @IsNumber()
    Id: number

    @IsString()
    Placa: string

    @IsString()
    fecha_infraccion: string

    @IsString()
    fecha_creacion: string

    @IsString()
    Ciudad: string

    @IsString()
    Infraccion: string

    @IsString()
    Usuario: string

    @IsString()
    Rango: string

    @IsNumber()
    base_subpoena: number

    @IsString()
    Estado: string

    @IsString()
    hora_fecha_infraccion: string

    @IsString()
    infractionDescription: string

    @IsArray()
    files: []

    @IsObject()
    infractionsInfo: {}

    @IsNumber()
    secretaria_id: number

    @IsNumber()
    rango_id: number

    @IsObject()
    inforinfractor: Inforinfractor

    @IsObject()
    infoVehicle: InfoVehicle

    @IsString()
    secretaria_adress: string;

    @IsString()
    agent_plate: string;

    @IsString()
    infractionValue: string
}
// {
//     "cargaArchivoComparendos": {
//         "clave": "CucUt4wSC0Mp",
//         "secretaria": "54001000",
//         "usuario": "cucutaws",
//         "iNconsecutivoComparendo": "1",
//         "iNnumeroComparendo": "54001000000041490767",
//         "iNfecha": "12/09/2023",
//         "iNhora": "1246",
//         "iNdireccion": "AV 0 CON CLL 1",
//         "iNdivipoMunicipio": "54001000",
//         "iNlocalidadComuna": "",
//         "iNplaca": "JIW06C",
//         "iNdivipoMatricula": "54405000",
//         "iNtipoV": "10",
//         "iNtipoS": "3",
//         "iNcodigoRa": "1",
//         "iNcodigoMo": "1",
//         "iNcodigoPa": "2",
//         "iNidInfractor": "88271399",
//         "iNtipoD": "1",
//         "iNnombreInfractor": "JAIRO",
//         "iNapellidoInfractor": "HERNANDEZ SANCHEZ",
//         "iNedadIn": "39",
//         "iNdireccionInfractor": "AV. 1 N. 6-12 SAN JERONIMO",
//         "iNemail": "",
//         "iNtelefonoInfractor": "3112940422",
//         "iNciudadInfractor": "54001000",
//         "iNlicenciaConduccion": "",
//         "iNtipoC": "",
//         "iNidSecretariaExpide": "",
//         "iNfechaVence": "",
//         "iNtipoInfractor": "1",
//         "iNlicenciaTransito": "",
//         "iNdivipoLicencia": "",
//         "iNidentificacion": "",
//         "iNidTipoDocP": "",
//         "iNnombreProp": "",
//         "iNnombreEmpresa": "",
//         "iNnitEmpresa": "",
//         "iNtarjetaOperacion": "",
//         "iNplacaAgente": "182342",
//         "iNobservaciones": "",
//         "iNfuga": "N",
//         "iNaccidente": "N",
//         "iNinmovilizacion": "N",
//         "iNpatioInmoviliza": "",
//         "iNdirPatioInmovi": "",
//         "iNgruaNumero": "",
//         "iNplacaGrua": "",
//         "iNconsecutivoIn": "",
//         "iNidentificacionTestigo": "",
//         "iNnombreTestigo": "",
//         "iNdirecTesti": "",
//         "iNteleTestigo": "",
//         "iNvalorComp": "522789",
//         "iNvalorAdi": "0",
//         "iNorganismoTransito": "54001000",
//         "iNestado": "1",
//         "iNestadoComparendoPolca": "N",
//         "iNcodigoInfraccion": "C35",
//         "iNvalorInf": " ",
//         "iNgradoAlcoholemia": "",
//         "iNcomparendoElectronico": "S",
//         "iNfechaNotificacion": "09/10/2023",
//         "urlEvidencias": "https://cdn.trafficsoft.co/certificados_pdf/2023-10-06/54001000000041490767-Sun-Oct-08-09:42:47-COT-2023-35f7ec5b-05c6-451d-a70b-dde4de501b4c.pdf",
//         "fotoId": "",
//         "videoId": "",
//         "iNsinInfractor": "",
//         "iNCodigoSistema": ""
//     }
// }