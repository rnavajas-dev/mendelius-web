var turno = 0;
var n_ronda = 0;
var n_card;

var socket;

var window_width;
var window_height;
var card_height;
var card_width;

var top_mazo;
var left_mazo;
var top_roba;
var left_roba;

var connected = 0;
var gamming = 0;
var round_init = 1;

var puntuaje_a, puntuaje_b;
var puntuaje_ronda_a, puntuaje_ronda_b;

var $tapete, $zona_propia, $zona_contrario, $zona_neutra, $guisante_turno, $carta_roba, $carta_mazo;

var jugadores;

var connection_step = 0;

var f_practica = 0;

$(function(){
    $(document).on("touchstart mousedown", ".zona_propia .card", function(){
        $(this).css("z-index", 15);
    });

    $(document).on("touchend touchcancel mouseup", ".zona_propia .card", function(){
        $(this).css("z-index", $(this).attr("pos"));
    });

    $(document).on("touchstart click", ".btn_info", info_game);
});

function preinit_game() {
    /* Parseamos elementos fijos */
    $tapete         = $(".tapete");
    $zona_propia    = $(".zona_propia");
    $zona_contrario = $(".zona_contrario");
    $zona_neutra    = $(".zona_neutra");
    $carta_roba     = $(".roba", $zona_neutra);
    $carta_mazo     = $(".mazo", $zona_neutra);
    $guisante_turno = $("#guisante_turno");

    connection_step = 1;

    return tipo_partida();
}

function tipo_partida() {
    $().dialog("<h1>Tipo de partida</h1>Selecciona el tipo de partida:<a href='javascript:select_tipo_partida(1);' class='button center'>Practicar contra la IA</a><div class='center' style='width:100%'>- o -</div><a href='javascript:select_tipo_partida(0);' class='button center'>Jugar aleatorio</a>", { clicktoclose: false },function(){ if(connection_step == 2) desconnect(); });
}

function select_tipo_partida(practica) {
    f_practica = practica;
    init_game();
}

function init_game() {
    /* Iniciamos la partida */
    connection_step = 4;

    if (!socket) {
        socket = io.connect("https://mbellido.com:3000", { reconnect: false });

        $().dialog("Conectando con el servidor...<br /><br /><div class='img center'><img src='img/guisante.png' class='' id='guisante_load'></div>",{ clicktoclose: false },function(){ stop_loading("#guisante_load"); if(connection_step == 4) desconnect(); });
        loading("#guisante_load");

        socket.on("connect", function(){
            /* Conectado */
            socket.emit("login", { practica: f_practica });
        });

        socket.on("connect_failed", function(){
            $().dialog("Se ha producido un fallo de conexión.<br /><a href='javascript:close_dialog(function(){ desconnect(); });' class='button center'>OK</a>", {}, function(){ desconnect(); });
        });

        socket.on("wait", function() {
            connection_step = 5;
            connected = 1;
            $().dialog("Buscando rival...<br /><br /><div class='img center'><img src='img/guisante.png' class='' id='guisante_load'></div>",
                { clicktoclose: false },
                function(){
                    stop_loading("#guisante_load");
                    if(connection_step == 5) {
                        desconnect();
                    }
                }
            );
            loading("#guisante_load");
        });

        socket.on("user_disconnected", function(){
            if(connected) {
                connected = 0;
                socket.disconnect();
                $().dialog("El rival ha abandonado la partida.<br /><a href='javascript:close_dialog();' class='button center'>OK</a>", {}, function(){ desconnect() });
            }
        });

        socket.on('disconnect',function() {
            if(connected) {
                connected = 0;
                //DESCONEXION
                socket.disconnect();
                $().dialog("Te has desconectado por inactividad.<br /><a href='javascript:close_dialog(function(){ desconnect(); });' class='button center'>OK</a>", {}, function(){ desconnect() });
            }
        });

        socket.on("start_game", function(data) {
            connection_step = 6;

            connected = 1;
            gamming = 1;

            puntuaje_a = puntuaje_b = 0;
            puntuaje_ronda_a = new Array();
            puntuaje_ronda_b = new Array();

            jugadores = new Array();

            jugadores[0] = new Jugador(data.id_j0, data.nombre_j0);
            jugadores[1] = new Jugador(data.id_j1, data.nombre_j1);

            close_dialog();
            //¡Rival Encontrado! ¡A jugar!
        });

        socket.on("new_round", function(data) {
            //¡Nueva Ronda! Ronda: data.ronda
            n_ronda = data.ronda;
            round_init = 1;

            $.ajax({
                url: "pages/instrucciones_" + n_ronda + ".html",
                type: "GET",
                dataType: "html",
                data: { },
            })
            .done(function(data) {
                $().dialog(data + "<br /><a href='javascript:close_dialog();' class='button center'>¡JUGAR!</a>", { clicktoclose: false });
            });
        });

        socket.on("new_turno", function(data) {
            stop_loading();
            turno = data.turno;
            var carta_robo = data.carta_robo;

            if(round_init) {
                n_card = 0;
                round_init = 0;

                var mano = data.mano;

                $zona_propia.html("");
                $zona_contrario.html("");

                for(i in mano.cartas) {
                    $zona_propia.append("<a href='javascript:;' class='card needsclick' rel='" + (n_card++) + "' pos='" + (n_card - 1) + "' style='z-index:" + (n_card - 1) + "'>" + card_html(mano.cartas[i]) + "</a>");
                    $zona_contrario.append("<a href='javascript:;' class='card' pos='" + (n_card - 1) + "'>" + card_html() + "</a>");
                    //mano.cartas[i].generacion + " - " + mano.cartas[i].genero + " - " + mano.cartas[i].genotipo
                }

                $carta_roba.html("").append(card_html(carta_robo));
                //CARTA PARA ROBAR: " + carta_robo.generacion + " - " + carta_robo.genero + " - " + carta_robo.genotipo

                coloca_cards();
            } else {
                var j = 0;
                $(".card", $zona_propia).each(function(){
                    $(this).attr("rel", j++);
                    $(this).css("z-index", $(this).attr("pos"));
                });

                if(turno) {
                    var top_sendcard = $(".card:last", $zona_contrario).position().top + $zona_contrario.position().top;
                    var left_sendcard = $(".card:last", $zona_contrario).position().left;

                    $tapete.append("<a href='javascript:;' class='card ghost' rel='nueva_carta' style='top: " + top_sendcard + "px; left: " + left_sendcard + "px; '>" + card_html(carta_robo) + "</a>");
                    ajusta_tamanos();

                    $(".ghost").css("z-index", "15").addClass("flip").animate({ top: top_roba + 0.01 + "px", left: left_roba + 0.01 + "px" }, 600, function(){ $(".roba").html($(this).html()); $(this).remove(); });

                    $(".card:last", $zona_contrario).remove();

                    recoloca_cards($zona_contrario, 300);

                    setTimeout(function(){ //Si han pasado 100ms despues de la animación y no la ha hecho (la pantalla no estaba visible) lo hacemos manual
                        $carta_roba.html(card_html(carta_robo));
                        $(".ghost").stop().remove();

                        recoloca_cards($zona_contrario, 0);
                    }, 1000);

                }
            }

            if(turno)
                $guisante_turno.animate({ top: (window_height - card_height - 5 - $guisante_turno.height()) + "px" }, 300);
            else
                $guisante_turno.animate({ top: card_height + "px" }, 300);

            init_ordercards();
        });

        socket.on("robo_card", function(data) {
            stop_loading();

            var carta_robo = data.card;
            var mov = data.mov;

            //He robado la carta: " + carta_robo.generacion + " - " + carta_robo.genero + " - " + carta_robo.genotipo

            switch(mov) {
                case 1: //Roba del mazo
                    top_ghost = top_mazo;
                    left_ghost = left_mazo;

                    var flip_ghost = "";
                    break;
                case 2: //Roba la carta
                    top_ghost = top_roba;
                    left_ghost = left_roba;

                    var flip_ghost = "flip";
                    break;
            }

            $tapete.append("<a href='javascript:;' class='card ghost " + flip_ghost + "' rel='nueva_carta' style='top: " + top_ghost + "px; left: " + left_ghost + "px'>" + card_html(carta_robo) + "</a>");
            $zona_propia.append("<a href='javascript:;' class='card nueva_carta flip' rel='" + (n_card++) + "' pos='" + (n_card - 1) + "' style='z-index:" + (n_card - 1) + "'>" + card_html(carta_robo) + "</a>");

            ajusta_tamanos();
            if(mov == 2) //Roba carta
                $carta_roba.html("");

            recoloca_cards($zona_propia, 300);

            var n_cards = $(".card", $zona_propia).size();

            $(".ghost").css("z-index", "5").addClass("flip").animate({ top: $zona_propia.position().top + 0.01, left: get_pos_card($zona_propia, n_card - 1) + 0.01 }, 300, function() {

                $(".nueva_carta").css("top", $(".nueva_carta").position().top + "px");
                $(".nueva_carta").css("bottom", "auto");

                $(".nueva_carta").css("visibility", "visible").removeClass("nueva_carta");

                $(this).remove();
            });

            //$(".zona_propia .card").draggable("destroy");
            $(".card", $zona_propia).draggable({
                axis: "y",
                containment: [0, window_height - card_height * 2, 0, window_height - card_height + 10],
                start: function( event, ui ) {
                    $(this).css("z-index", 15);
                },
                drag: function( event, ui ) {
                    //$(this).css("z-index", 15);
                },
                stop: function( event, ui ) {
                    if(($(this).position().top - $(".card", $zona_propia).not(this).position().top) * (-1) * 100 / $(this).height() > 50) {
                        $(".card", $zona_propia).draggable("destroy");

                        send_card($(this).attr("rel"));

                        var pos = parseInt($(this).attr("pos"));

                        $(".card", $zona_propia).each(function(){
                            if($(this).attr("pos") > pos)
                                $(this).attr("pos", $(this).attr("pos") - 1);
                        });

                        var top_sendcard = $(this).position().top + $zona_propia.position().top;
                        var left_sendcard = $(this).position().left;

                        $tapete.append("<a href='javascript:;' class='card ghost flip' rel='nueva_carta' style='top: " + top_sendcard + "px; left: " + left_sendcard + "px; '>" + $(this).html() + "</a>");
                        ajusta_tamanos();
                        $(".ghost").css("z-index", "5").animate({ top: $zona_neutra.position().top + $carta_roba.position().top + parseFloat($zona_neutra.css("margin-top")), left: $carta_roba.position().left + "px" }, 300, function() {
                            $carta_roba.html($(this).html());
                            $(this).remove();
                        });

                        $(this).remove();
                        n_card--;

                        recoloca_cards($zona_propia, 300);
                    } else {
                        $(this).css("z-index", $(this).attr("pos"));
                        $(this).animate({ top: 0.01 + "px" }, 300, function(){ $(this).css("top", "0px"); });
                    }
                }
            });
        });

        socket.on("robo_card_rival", function(data) {
            //HA ROBADO

            var mov = data.mov;

            switch(mov) {
                case 1: //Roba del mazo
                    top_ghost = top_mazo;
                    left_ghost = left_mazo;

                    var flip_ghost = "";
                    break;
                case 2: //Roba la carta
                    top_ghost = top_roba;
                    left_ghost = left_roba;

                    var flip_ghost = "flip";
                    break;
            }

            var n_card_contrario = n_card;

            $tapete.append("<a href='javascript:;' class='card ghost " + flip_ghost + "' rel='nueva_carta' style='top: " + top_ghost + "px; left: " + left_ghost + "px'>" + $carta_roba.html() + "</a>");
            $zona_contrario.append("<a href='javascript:;' class='card nueva_carta' rel='" + (n_card_contrario++) + "' pos='" + (n_card_contrario - 1) + "' style='z-index:" + (n_card_contrario - 1) + "'>" + card_html() + "</a>");

            ajusta_tamanos();
            if(mov == 2) //Roba carta
                $carta_roba.html("");

            recoloca_cards($zona_contrario, 300);

            $(".ghost").css("z-index", "15").removeClass("flip").animate({ top: $zona_contrario.position().top + 0.01, left: get_pos_card($zona_contrario, n_card_contrario - 1) + 0.01 }, 300, function() {

                $(".nueva_carta").css("top", $(".nueva_carta").position().top + "px");
                $(".nueva_carta").css("bottom", "auto");

                $(".nueva_carta").css("visibility", "visible").removeClass("nueva_carta");

                $(this).remove();
            });

            setTimeout(function(){ //Si han pasado 100ms despues de la animación y no la ha hecho (la pantalla no estaba visible) lo hacemos manual(".nueva_carta").css("top", $(".nueva_carta").position().top + "px");
                $(".nueva_carta").css("bottom", "auto");

                $(".nueva_carta").css("visibility", "visible").removeClass("nueva_carta");
                $(".ghost").stop().remove();

                recoloca_cards($zona_contrario, 0);
            }, 1000);
        });

        socket.on("mendelius", function(data) {
            puntuaje_a                = data.puntuaje_a;
            puntuaje_b                = data.puntuaje_b;
            puntuaje_ronda_a[n_ronda] = data.puntuaje_ronda_a;
            puntuaje_ronda_b[n_ronda] = data.puntuaje_ronda_b;

            var html_mendelius = "<h1 class='center'>¡Mendelius!</h1>\
                                  <table class='marcador' cellpadding='0' cellspacing='0'>\
                                      <thead>\
                                          <tr>\
                                              <th style='' class='t_l'><a href='javascript:;'></a></th>\
                                              <th style='width: 38%; word-wrap: break-word; vertical-align: top'><a href='javascript:;'><img src='img/invitado.png' class='img_perfil'><br>Tu</a></th>\
                                              <th style='width: 38%; word-wrap: break-word; vertical-align: top' class='last t_r'><a href='javascript:;'><img src='img/invitado.png' class='img_perfil'><br>Rival</a></th>\
                                          </tr>\
                                      </thead>\
                                      <tbody>\
                                          <tr>\
                                              <th><a href='javascript:;'>R</a></th>\
                                              <td class='last_b'><a href='javascript:;'>" + puntuaje_ronda_a[n_ronda] + "</a></td>\
                                              <td class='last_b'><a href='javascript:;'>" + puntuaje_ronda_b[n_ronda] + "</a></td>\
                                          </tr>\
                                          <tr>\
                                              <th class='last_b b_l'><a href=''>T</a></th>\
                                              <th class='last_b'><a href='javascript:;'>" + puntuaje_a + "</a></th>\
                                              <th class='last_b last b_r'><a href='javascript:;'>" + puntuaje_b + "</a></th>\
                                          </tr>\
                                      </tbody>\
                                  </table>";

            html_mendelius += get_manowin_html(data.mano_win);

            html_mendelius +=    "<div class='clear'></div>\
                                  <br /><a href='javascript:close_dialog();' class='button center'>SIGUIENTE RONDA</a><br />\
                                  <div class='clear'></div>"

            $().dialog(html_mendelius, { clicktoclose: false }, function(){ if(turno==3) next_round(); });

            setTimeout(function(){
                ajusta_tamanos();

                var myScroll = new IScroll('.cDialogIn', {
                    click: false,
                    preventDefaultException: { tagName:/.*/ }
                });

                $(".card.mini").addClass("flip");
            }, 0);

            turno = 3;
        });

        socket.on("mendelius_end", function(data) {
            puntuaje_a                = data.puntuaje_a;
            puntuaje_b                = data.puntuaje_b;
            puntuaje_ronda_a[n_ronda] = data.puntuaje_ronda_a;
            puntuaje_ronda_b[n_ronda] = data.puntuaje_ronda_b;

            socket.disconnect();
            connected = 0;

            //¡FIN DEL JUEGO!

            var frase = (data.gana == 1) ? "¡HAS GANADO!" : "¡HAS PERDIDO!";


            $().dialog("<h1 class='center'>¡Mendelius!</h1>\
                        <h1 class='center'>¡FIN DEL JUEGO!</h1>\
                        <h1 class='center'>" + frase + "</h1>\
                        <table class='marcador' cellpadding='0' cellspacing='0'>\
                            <thead>\
                                <tr>\
                                    <th style='' class='t_l'><a href='javascript:;'></a></th>\
                                    <th style='width: 38%; word-wrap: break-word; vertical-align: top'><a href='javascript:;'><img src='img/invitado.png' class='img_perfil'><br>Tu</a></th>\
                                    <th style='width: 38%; word-wrap: break-word; vertical-align: top' class='last t_r'><a href='javascript:;'><img src='img/invitado.png' class='img_perfil'><br>Rival</a></th>\
                                </tr>\
                            </thead>\
                            <tbody>\
                                <tr>\
                                    <th><a href='javascript:;'>R</a></th>\
                                    <td class='last_b'><a href='javascript:;'>" + puntuaje_ronda_a[n_ronda] + "</a></td>\
                                    <td class='last_b'><a href='javascript:;'>" + puntuaje_ronda_b[n_ronda] + "</a></td>\
                                </tr>\
                                <tr>\
                                    <th class='last_b b_l'><a href=''>T</a></th>\
                                    <th class='last_b'><a href='javascript:;'>" + puntuaje_a + "</a></th>\
                                    <th class='last_b last b_r'><a href='javascript:;'>" + puntuaje_b + "</a></th>\
                                </tr>\
                            </tbody>\
                        </table>\
                        <br /><a href='javascript:close_dialog();' class='button center'>OK</a>", { clicktoclose: false }, function(){ desconnect(); });
            turno = 3;
        });

    } else {
        //RECONECTAMOS
        socket.socket.connect();

        connection_step = 4;
        $().dialog("Conectando con el servidor...<br /><br /><div class='img center'><img src='img/guisante.png' class='' id='guisante_load'></div>",{ clicktoclose: false },function(){ stop_loading("#guisante_load"); if(connection_step == 4) desconnect(); });
        loading("#guisante_load");
    }
}

function next_round() {
    if(turno == 3) {
        turno = 4;
        socket.emit("next_round");
        stop_loading();
        $().dialog("Esperando al rival...<br /><br /><div class='img center'><img src='img/guisante.png' class='' id='guisante_load'></div>", { clicktoclose: false },function() {});
        loading("#guisante_load");
    }
}

function send_mov(n) {
    if(turno == 1) {
        turno = 2;
        socket.emit("send_mov", { mov: n });
        loading();
    }
}

function send_card(n) {
    if(turno == 2) {
        socket.emit("send_card", { card: n });
        loading();
    }
}

function ajusta_tamanos() {
    window_width = $(window).width();
    window_height = $(window).height();

    card_height = window_height * 0.30;
    card_width = card_height * 0.71

    $(".card").css("height", card_height + "px");
    $(".card").css("width", card_width + "px");

    $(".card.mini").css("height", card_height/2 + "px");
    $(".card.mini").css("width", card_width/2 + "px");

    $zona_propia.css("height", card_height + "px").css("top", parseFloat((window_height - card_height) + 10) + "px");
    $zona_contrario.css("height", card_height + "px").css("top", "-10px");
    $zona_neutra.css("height", card_height + "px").css("top", parseFloat((window_height/2 - card_height/2)) + "px");
}

function coloca_cards() {
    setTimeout(function(){
        top_mazo    = $zona_neutra.position().top + $carta_mazo.position().top;
        left_mazo   = $zona_neutra.position().left + $carta_mazo.position().left;
        top_roba    = $zona_neutra.position().top + $carta_roba.position().top;
        left_roba   = $zona_neutra.position().left + $carta_roba.position().left;

        var n_cards = $(".zona_contrario .card").size();

        reparte     = 0;
        var i       = 0;

        $(".card", $zona_contrario).each(function() {
            $(this).addClass("contrario_card_" + (++i));
            $(this).css("visibility", "hidden");
            $tapete.append("<a href='javascript:;' class='card ghost' rel='contrario_card_" + i + "' style='top: " + top_mazo + "px; left: " + left_mazo + "px'>" + $(this).html() + "</a>");
        });

        var j = 0;
        $(".card", $zona_propia).each(function() {
            $(this).addClass("propia_card_" + (++j));
            $(this).css("visibility", "hidden");
            $tapete.append("<a href='javascript:;' class='card ghost' rel='propia_card_" + j + "' style='top: " + top_mazo + "px; left: " + left_mazo + "px'>" + $(this).html() + "</a>");
        });

        $carta_roba.css("visibility", "hidden");
        $tapete.append("<a href='javascript:;' class='card ghost' rel='roba' style='top: " + top_mazo + "px; left: " + left_mazo + "px'>" + $carta_roba.html() + "</a>");

        setTimeout(function() {
            ajusta_tamanos();
            $(".card.ghost").each(function(){
                var clase = $(this).attr("rel");

                var top_card = parseFloat($("." + clase).parent().position().top + $("." + clase).position().top);
                var left_card = parseFloat($("." + clase).parent().position().left + $("." + clase).position().left);

                //El 0.01 es porque si es la misma posicion en la que está no lo hace bien (vuelve primero a 0)
                $(this).animate({ top: top_card + 0.01, left: left_card + 0.01 }, 600, function(){ $("." + clase).css("visibility", "visible"); $(this).remove(); });

                setTimeout(function(){ //Si han pasado 100ms despues de la animación y no la ha hecho (la pantalla no estaba visible) lo hacemos manual
                    $(this).stop().remove();
                    $("." + clase).css("visibility", "visible");

                    $(".card", $zona_propia).addClass("flip");
                    $carta_roba.addClass("flip");
                }, 1000);

            });
        }, 0);

        recoloca_cards($zona_propia, 0);
        recoloca_cards($zona_contrario, 0);

        $guisante_turno.css("margin-left", (-1) * ($guisante_turno.width() / 2) + "px");

    }, 100);
}

function recoloca_cards($box, time) {
    $(" .card", $box).not(".dragging").each(function(){
        var left_pos = $(this).css("left");
        $(this).css("z-index", $(this).attr("pos")).animate( { left: (get_pos_card($box,$(this).attr("pos")) + 0.01) + "px"}, time, function(){ $(this).css("left", get_pos_card($box,$(this).attr("pos")) + "px"); });
    });
}

function get_pos_card($box, n) {
    var margen = 8; //Porcentual
    margen = $box.width() * margen/100;
    var bigbox_width = $box.width() - margen * 2;

    var box_width = card_width;
    var n_box = $(" .card", $box).size();

    var offset = bigbox_width - (bigbox_width * ((n_box - 1) * 100/n_box)/100 + box_width);

    var perc = (n) * (100/n_box);
    var pos_px = ((bigbox_width + offset) * perc/100) + margen/1.5;

    return pos_px;
}

function init_ordercards() {
    $(".card", $zona_propia).draggable({
        axis: "x",
        containment: [0, 0, window_width - card_width, 0],
        start: function( event, ui ) {
            $(this).addClass("dragging").css("z-index", 15);
        },
        drag: function( event, ui ) {
            $card = $(this);
            var pos = parseInt($card.attr("pos"));

            $(".card", $zona_propia).each(function(){
                if($(this).attr("pos") == parseInt(pos - 1) && $(this).position().left > $card.position().left) {
                    $card.attr("pos", $(this).attr("pos"));
                    $(this).attr("pos", pos);
                    //recoloca_cards($zona_propia, 300);
                }

                if($(this).attr("pos") == parseInt(pos + 1) && $(this).position().left < $card.position().left) {
                    $card.attr("pos", $(this).attr("pos"));
                    $(this).attr("pos", pos);
                    //recoloca_cards($zona_propia, 300);
                }
            });
        },
        stop: function( event, ui ) {
            $(this).removeClass("dragging").css("z-index", $(this).attr("pos"));
            recoloca_cards($zona_propia, 300);
        }
    });
}

var timer_loading, timer_stop_loading, degree = 0;
function loading(guisante) {
    clearTimeout(timer_stop_loading);

    $guisante = (guisante != undefined) ? $(guisante) : $guisante_turno;

    $guisante.css({ WebkitTransform: 'rotate(' + degree + 'deg)'}).css({ '-moz-transform': 'rotate(' + degree + 'deg)'});

    timer_loading = setTimeout(function() {
        degree+=2; loading(guisante);
    },5);
}

function stop_loading(guisante) {
    clearTimeout(timer_loading);
    //PARANDO: guisante
    $guisante = (guisante != undefined) ? $(guisante) : $guisante_turno;

    degree = 0;

    $guisante.css({ WebkitTransform: 'rotate(' + degree + 'deg)'}).css({ '-moz-transform': 'rotate(' + degree + 'deg)'});
}

function desconnect() {
    gamming         = 0;
    connected       = 0;
    round_init      = 1;
    connection_step = 0;

    close_dialog();
    stop_loading();

    if(socket)
        socket.disconnect();
    if(pag_act != "home")
        load_content("home");
}

function info_game() {
    var marcador_html = "<h1>Marcador</h1>\
                        <table class='marcador' cellpadding='0' cellspacing='0'>\
                            <thead>\
                                <tr>\
                                    <th style='' class='t_l'><a href='javascript:;'>R</a></th>\
                                    <th style='width: 38%; word-wrap: break-word; vertical-align: top'><a href='javascript:;'><img src='img/invitado.png' class='img_perfil'><br>Tu</a></th>\
                                    <th style='width: 38%; word-wrap: break-word; vertical-align: top' class='last t_r'><a href='javascript:;'><img src='img/invitado.png' class='img_perfil'><br>Rival</a></th>\
                                </tr>\
                            </thead>\
                            <tbody>";

    for(i in puntuaje_ronda_a) {
        var clase_b = (i == puntuaje_ronda_a.length - 1) ? "last_b" : "";
        marcador_html += "        <tr>\
                                      <th><a href='javascript:;'>" + i + "</a></th>\
                                      <td class='" + clase_b + "'><a href='javascript:;'>" + puntuaje_ronda_a[i] + "</a></td>\
                                      <td class='" + clase_b + "'><a href='javascript:;'>" + puntuaje_ronda_b[i] + "</a></td>\
                                  </tr>";
    }

    marcador_html += "        <tr>\
                                  <th class='last_b b_l'><a href=''>T</a></th>\
                                  <th class='last_b'><a href='javascript:;'>" + puntuaje_a + "</a></th>\
                                  <th class='last_b last b_r'><a href='javascript:;'>" + puntuaje_b + "</a></th>\
                              </tr>\
                          </tbody>\
                      </table>";


    $.ajax({
        url: "pages/instrucciones_" + n_ronda + ".html",
        type: "GET",
        dataType: "html",
        data: { },
    })
    .done(function(data) {
        $().dialog(data + "<br />" + marcador_html + "<a href='javascript:close_dialog();' class='button center'>¡JUGAR!</a><br /><div class='clear'></div>", { clicktoclose: false });
    });
}

function card_html(card) {
    var card_back = (card) ? "<div class='card_c needsclick card_" + card.generacion + "_" + card.genero + "_" + card.genotipo + "'></div>" : "";
    return "<div class='front'><div class='card_c reverso'></div></div><div class='back'>" + card_back + "</div>";
}

function get_manowin_html(mano_win) {
    var html = "<div class='mano_win'>";

    for(i in mano_win.cartas) {
        switch(n_ronda){
            case 1: html += (i == 3) ? "<div class='clear'></div>" : ""; break;
            case 2: html += (i == 4) ? "<div class='clear'></div>" : ""; break;
            case 3: case 4: html += (i == 4) ? "<div class='clear'></div>" : ""; break;
            case 5: html += (i == 2 || i == 6) ? "<div class='clear'></div>" : ""; break;
            case 6: html += (i == 2 || i == 6) ? "<div class='clear'></div>" : ""; break;
            case 7: html += (i == 3 || i == 6 || i == 9 || i == 12) ? "<div class='clear'></div>" : ""; break;
        }
        html += "<a href='javascript:;' class='card mini'>" + card_html(mano_win.cartas[i]) + "</a>";
    }

    html +=    "</div>";

    return html;
}

