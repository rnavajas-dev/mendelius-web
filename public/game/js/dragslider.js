(function($) {

    $.fn.dragSlider = function(options){
      
        // default configuration properties
        var defaults = {
            numericId : 'controls',     // unique name of the control element
            width : 900,                // width of the slider
            height : 500,               // height of the slider
            dragEffect : true,          // if true enables the drag effect
            autoCenter : true,          // if true center the slider horizontally
            imageAutoFit : false,       // if true fit the image to the slider size
            speed : 200,                // animation's speed
        }; 
        
        var options = $.extend(defaults, options);  
        var obj = $(this);
        var w = options.width;
        var h = options.height;
        var s = $("li", obj).length; // number of slides
        var clickable = true;
        var timeout;
        var t = 0;
        
        $(obj).width(w); 
        $(obj).height(h);
        
        if(options.autoCenter)
            $(obj).css('margin', '0 auto'); 
            
        $("li", obj).width(w);
        $("li", obj).height(h);
        $("ul", obj).width(s*w);
        
        if(options.imageAutoFit){
            $("img", obj).css({ "max-width": "100%", "max-height": "100%" });
        }

        function setCurrentSlide(i){
            i = parseInt(i)+1;
            $("li", "#" + options.numericId).removeClass("current");
            $("li#" + options.numericId + i).addClass("current");
        };
        
        function adjust(){
            clickable = true;
            setCurrentSlide(t);
        };
        
        function changeSlide(dir,clicked){
            //if (clickable){
                clickable = false;
                var ot = t;
                t = parseInt(dir);
                var diff = (Math.abs(ot-t)) ? Math.abs(ot-t) : 1;
                var speed = diff*options.speed;     
                p = (t*w*-1);

                if(leftMargin<0) {
                    adjust();
                    $("ul",obj).css({ "-webkit-transition-duration": speed+"ms", "-webkit-transform": "translate3d(" + parseInt(p) + "px,0,0)" });                           
                }
                if(clicked) clearTimeout(timeout);
            //};
        };

        var leftMargin;

        if(options.dragEffect){
            $(obj).bind("touchstart", function(event) {
                event.preventDefault();
                var x_origine = event.originalEvent.touches[0].pageX;
                $(this).bind("touchmove", function(event){
                    event.preventDefault();
                    var x_diff = x_origine - event.originalEvent.touches[0].pageX;

                    leftMargin = (t*w + x_diff)*-1;

                    if(leftMargin<0 && leftMargin>(s-1)*w*-1){
                        $("ul",$(this)).css({ "-webkit-transition-duration": "0ms", "-webkit-transform": "translate3d(" + parseInt(leftMargin) + "px,0,0)" });
                    }               
                });

            });

            $(obj).bind("touchend touchcancel", function(event) {
                event.preventDefault();
                $(this).unbind("touchmove");

                if(leftMargin<0 && leftMargin>(s-1)*w*-1)
                    t = parseInt(Math.round(leftMargin/w*-1));

                changeSlide(t,true);
            });
        }
        
        //document.ondragstart = function () { return false; };// disable image dragging default action
        setCurrentSlide(0);
    };

})(jQuery);

function transitionEndEventName () {
    var i,
        undefined,
        el = document.createElement('div'),
        transitions = {
            'transition':'transitionend',
            'OTransition':'otransitionend',  // oTransitionEnd in very old Opera
            'MozTransition':'transitionend',
            'WebkitTransition':'webkitTransitionEnd'
        };

    for (i in transitions) {
        if (transitions.hasOwnProperty(i) && el.style[i] !== undefined) {
            return transitions[i];
        }
    }
}