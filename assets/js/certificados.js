const cert1 = document.querySelector("#cert1");
const cert2 = document.querySelector("#cert2");
const cert3 = document.querySelector("#cert3");

function pantallaCompleta(url){
    window.open(url, '_blank');
}

window.pantallaCompleta = pantallaCompleta;