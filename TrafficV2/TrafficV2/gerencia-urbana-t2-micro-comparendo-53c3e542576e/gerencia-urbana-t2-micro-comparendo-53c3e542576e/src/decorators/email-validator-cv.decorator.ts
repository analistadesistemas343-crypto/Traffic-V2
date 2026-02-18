
import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';


export function IsOptionalCustom(value: string,validationOptions?: ValidationOptions) {
    return function (object: Object, propertyEmail: string) {
        registerDecorator({
            name: 'isEmailOptional',
            target: object.constructor,
            propertyName: propertyEmail,
            constraints: [value],
            options: validationOptions,
            validator: {
                validate(value: any, args: ValidationArguments) {
                    const [relatedPropertyName] = args.constraints;
                    if (!value) {
                        return true;
                    } else {
                        switch (relatedPropertyName) {
                            case 'email_2':
                                const pattern_email = /([-!#-'*+/-9=?A-Z^-~]+(\.[-!#-'*+/-9=?A-Z^-~]+)*|"([]!#-[^-~ \t]|(\\[\t -~]))+")@([-!#-'*+/-9=?A-Z^-~]+(\.[-!#-'*+/-9=?A-Z^-~]+)*|\[[\t -Z^-~]*])/; 
                                return pattern_email.test(value);
                            case 'page':
                                const pattern_page_with_https = /^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)$/
                                ; 
                                const pattern_page_not_http =/^[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
                                ; 
                                return pattern_page_with_https.test(value) || pattern_page_not_http.test(value);
                            default:
                                return false;
                        }
                    }
                }
            }
        })
    }
}