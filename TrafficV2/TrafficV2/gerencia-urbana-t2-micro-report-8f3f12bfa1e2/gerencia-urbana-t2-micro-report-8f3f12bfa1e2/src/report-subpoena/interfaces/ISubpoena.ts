export interface ISubpoena {
    id:             number;
    number_plate:   string;
    state:          number;
    base_subpoena:  number;
    cause_rejected: number;
    settings:       ISubpoenaSettings;
    creation_date:  Date;
    update_date:    Date;
    range_id:       string;
    occupied:       boolean;
    user_id:        UserID;
    infraction_id:  InfractionID;
    camera_id:      CameraID;
}

export interface CameraID {
    id:             number;
    code:           string;
    name:           string;
    url:            string;
    status:         boolean;
    type_status:    string;
    velMax:         string;
    creation_date:  Date;
    update_date:    Date;
    settings:       CameraIDSettings;
    secretaries_id: SecretariesID;
}

export interface SecretariesID {
    id:            number;
    name:          string;
    address:       string;
    nit:           string;
    email_1:       string;
    phone:         string;
    createdAt:     Date;
    creation_date: Date;
    update_date:   Date;
    settings:      SecretariesIDSettings;
}

export interface SecretariesIDSettings {
    city:             string;
    page:             string;
    files:            PurpleFile[];
    email_2:          string;
    comparecer:       string;
    days_attentions:  string;
    working_hours_am: string;
    working_hours_pm: string;
}

export interface PurpleFile {
    path:               string;
    type:               string;
    file_type:          string;
    original_file_name: string;
}

export interface CameraIDSettings {
    address:      string;
    latitud:      string;
    pri_via:      string;
    sec_via:      string;
    longitud:     string;
    localidad:    string;
    pri_tipo_via: string;
    sec_tipo_via: string;
}

export interface InfractionID {
    id:            number;
    code:          string;
    description:   string;
    value:         string;
    interval_days: string;
    status:        boolean;
    creation_date: Date;
    update_date:   Date;
}

export interface ISubpoenaSettings {
    date:        Date;
    files:       FluffyFile[];
    hour_minute: string;
}

export interface FluffyFile {
    path:                string;
    type?:               string;
    file_type?:          string;
    original_file_name?: string;
    status?:             string;
    extension?:          string;
}

export interface UserID {
    id:                    number;
    name:                  string;
    last_name:             string;
    identification_number: string;
    identification_type:   string;
    email:                 string;
    password_hash:         string;
    password_reset_token:  String;
    status:                boolean;
    certified_until:       Date;
    agent_plate:           string;
    is_agent:              boolean;
}
