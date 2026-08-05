$(function() {
	$(document).on("touchstart click", ".b_pun", function(){
		introduce_puntuacion($(this).attr("id"), $(this).text());
	});
});

function nombreJugador(n) {	
	if(n > 1) {
		var nombre = ($("#nombre").val()) ? $("#nombre").val() : "Jugador "+(n-1);
		$("#p"+(n-1)).html(nombre);
		close_dialog();
	}

	if(n==3) {
		close_dialog();
	} else {
		var devuelve = '\
						Nombre del jugador '+n+':<br /><br />\
						<div class="input"><input type="text" name="nombre" id="nombre" value="" placeholder="Jugador '+n+'"></div><br />\
						<a href="javascript:nombreJugador('+(n+1)+');" class="button center">OK</a>\
					   ';


		$().dialog(devuelve);

		setTimeout(function() { $("#nombre").focus(); }, 200);
	}
}

function introduce_puntuacion(id, act) {
	var devuelve = '\
					Introduce puntuación:<br /><br />\
					<div class="input"><input type="number" name="puntuacion" id="puntuacion" value="'+act+'"></div><br />\
					<a href="javascript:puntua('+(id)+');" class="button center">OK</a>\
				   ';


	$().dialog(devuelve);
		
	$("#puntuacion").focus();
}

function puntua(id) {
	$(id).html(parseInt($("#puntuacion").val()));
	close_dialog();

	calcula_puntos();
}

function calcula_puntos() {
	var total_1 = 0, total_2 = 0;

	$(".pp1").each(function() {
		total_1 += parseInt($(this).text());

		$("#t_1").html(total_1);
	});

	$(".pp2").each(function() {
		total_2 += parseInt($(this).text());

		$("#t_2").html(total_2);
	});
}
