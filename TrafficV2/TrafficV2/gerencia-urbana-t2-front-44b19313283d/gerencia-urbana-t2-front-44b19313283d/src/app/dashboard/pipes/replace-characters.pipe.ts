import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'replaceCharacters'
})
export class ReplaceCharactersPipe implements PipeTransform {

  transform(value: string, ...args: unknown[]): string {

    if (!value) {
      return value;
    }
    
    return value.replace(new RegExp(this.escapeStr('_'), 'g'), ' ');
  }

  escapeStr(str: string) {
    return str.replace(/[-\/\_\^$*+?.()|[\]{}]/g, '\\$&');
  }
}
