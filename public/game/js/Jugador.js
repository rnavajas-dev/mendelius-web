function Jugador(id, name) {
  this.id = id;
  this.name = name;

  this.puntuacion = 0;

  this.mano;

  this.getId = function() {
    return this.id;
  };

  this.getName = function() {
    return this.name;
  };
}
