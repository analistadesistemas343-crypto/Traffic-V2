import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-loader-page',
  templateUrl: './loader-page.component.html',
  styleUrls: ['./loader-page.component.css']
})
export class LoaderPageComponent implements OnInit {


  @Input()
  modalCertifyText: any;

  constructor() {}

   // TODO: validar la forma de desabilitar el esc en el modal de carga de por certiicar
  ngOnInit(): void {
  }

  movementFunction() {
    //Change the way the dots move from circular to linear
  
    //Define variables
    const checkBox = document.getElementById("myCheck2") as any;
    const dot1 = document.getElementById("dot1") as any;
    const dot2 = document.getElementById("dot2") as any;
    const dot3 = document.getElementById("dot3") as any;
    const dot4 = document.getElementById("dot4") as any;
    const body = document.getElementsByTagName("BODY")[0];
    const svg = document.getElementById("svg");
    const label = document.getElementById("switchLabel");
    const label2 = document.getElementById("switchLabel2");
  
    //If user wants linear
    if (checkBox.checked == true) {
      //Change each dots x and y values and their animation
      dot1.style.cy = 150;
      dot1.style.cx = 40;
      dot1.style.animation = "moveup 2s ease infinite alternate";
      dot2.style.cy = 150;
      dot2.style.cx = 80;
      dot2.style.animation = "moveup 2s ease 0.5s infinite alternate";
      dot3.style.cy = 150;
      dot3.style.cx = 120;
      dot3.style.animation = "moveup 2s ease 1s infinite alternate";
      dot4.style.cy = 150;
      dot4.style.cx = 160;
      dot4.style.animation = "moveup 2s ease 1.5s infinite alternate";
      svg.style.animation = "none"; //Turn off svg spinning animation
      svg.style.borderRadius = "0%"; //Make the svg back into a square
  
      //Spinning animation/default
    } else {
      //Set each dot to center of a quadrant of the square and reset their animations
      dot1.style.cy = 50;
      dot1.style.cx = 50;
      dot2.style.cy = 50;
      dot2.style.cx = 150;
      dot3.style.cy = 150;
      dot3.style.cx = 50;
      dot4.style.cy = 150;
      dot4.style.cx = 150;
      dot1.style.animation = "movein 5s ease infinite alternate";
      dot2.style.animation = "movein 5s ease infinite alternate";
      dot3.style.animation = "movein 5s ease infinite alternate";
      dot4.style.animation = "movein 5s ease infinite alternate";
      svg.style.animation = "spin 5s ease infinite alternate"; //Reset svg spin animation
      svg.style.borderRadius = "50%"; //Make svg a circle again
    }
  }
  
}
