var pag_act = "";

var $canvas;

window.addEventListener('load', function() {
    new FastClick(document.body);
}, false);

$(function() {
    $canvas = $(".canvas");

    $(document).on("touchstart click", ".open_popup", function(e){
        e.preventDefault();

        var url = $(this).attr("href");
        load_content(url, 1);
        
        return false;
    });

    $(document).on("touchstart click", ".menu_ppal a", function(e){
        e.preventDefault();

        if(!$(this).is(".open_popup")) {
            var url = $(this).attr("href");
            load_content(url);
        }
        
        return false;
    });
    
    document.addEventListener("backbutton", function(e) {
        e.preventDefault();

        back();
    }, false);

    setTimeout(function(){ load_content("home"); }, 1500)
});

function back(n) {
    if(gamming && !$(".cDialog").size() && n == undefined) {
        $().dialog("<h1>Estas jugando una partida<br />Si abandonas te contabilizará como perdida, ¿Deseas salir? </h1><a href='javascript:back(1);' class='button p_izq' style='width:46%'>SI</a><a href='javascript:close_dialog()' class='button p_der' style='width:46%'>NO</a>", { clicktoclose: false });
    } else {
        if(socket)
            desconnect();
        
        if($(".cDialog").size())
            close_dialog();
        else if(pag_act != "home")
            load_content("home");
        else
            navigator.app.exitApp();
    }
}

function load_content(url, popup) {
    $.ajax({
        url: url + ".html",
        type: "GET",
        dataType: "html",
        data: { },
    })
    .done(function(data) {      
        if(!popup) {
            pag_act = url;
            $canvas.fadeOut(300, function(){ $(this).html(data).fadeIn(300); });
        } else
            $().dialog(data);
    })
    .fail(function() {
        $().dialog('Sección no disponible<a href="javascript:close_dialog();" class="button center">OK</a>');
    });
}

function close_dialog(callback) {
    $(".cDialog").fadeOut(200, function(){ 
        $(this).remove(); 
        
        if (typeof callback == 'function') { // si el callback es una función
            callback.call(this); 
       }
    });
}
