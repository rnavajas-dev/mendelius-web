jQuery.fn.dialog = function(cont, options, callback) {
    options = jQuery.extend({
        top: '',
        width: 'auto',
        height: 'auto',
        bgColor: '#fff',
        clicktoclose: true
    }, options);
            
    cont = (cont) ? cont : (($(this).html()) ? $(this).html() : '');
    
    if($(".cDialog").size())
        $(".cDialog").remove();

    var m = '<div class="cDialog"><div class="bgCDialog"></div><div class="cDialogIn"><div style="position:relative;">' + cont + '</div></div></div>';
    $("body").append(m);

    $(".cDialog").css("opacity", 0).css("display", "block");

    setTimeout(function(){
        
        var ancho_box = (options.width=='auto') ? options.width : options.width + 'px';
        var alto_box = (options.height=='auto') ? options.height : options.height + 'px';
        
        $(".cDialogIn").css('width', ancho_box);
        $(".cDialogIn").css('height', alto_box);

        //$(".cDialog").css("opacity", "0");

        var alto = $(".cDialogIn").height();
        var ancho = $(".cDialogIn").width();

        $(".cDialogIn").css('width', ancho);
        $(".cDialogIn").css('height', alto);
        $(".cDialogIn").css('left', '50%');
        $(".cDialogIn").css('top', '50%');
        $(".cDialogIn").css('margin-left', '-' + 25 - (ancho/2) + 'px');
        $(".cDialogIn").css('margin-top', '-' + 25 - (alto/2) + 'px');

        setTimeout(function(){
            $(".cDialog").animate({ opacity: 1 }, 200);
        },0);
    }, 100);
    
    var myScroll = new IScroll('.cDialogIn', {
        click: false,
        preventDefaultException: { tagName:/.*/ }
    });
    
    if(options.clicktoclose)
        $(".bgCDialog").bind('touchstart', close);
    
    $(".cDialog").on("remove", function () {
        if (typeof callback == 'function') { // si el callback es una función
            callback(true);
        }
    });    

    function close()
    {
        $(".cDialog").fadeOut(200, function() { $(this).remove() });
        /*        
        if (typeof callback == 'function') { // si el callback es una función
            callback.call(this); 
        }
        */
    }   
}