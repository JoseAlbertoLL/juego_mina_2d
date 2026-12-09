import { Scene } from 'phaser';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        //  We loaded this image in our Boot Scene, so we can display it here
        this.add.image(512, 384, 'background');

        //  A simple progress bar. This is the outline of the bar.
        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

        //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
        const bar = this.add.rectangle(512-230, 384, 4, 28, 0xffffff);

        //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
        this.load.on('progress', (progress) => {

            //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
            bar.width = 4 + (460 * progress);

        });
    }

    preload() {
        this.load.setPath('assets');

        this.load.image('logo', 'logo.png');

        // Los audios están en public/audio/
        // Reiniciamos la ruta para que Phaser los encuentre.
        this.load.setPath('');

        this.load.audio('carrito_aterrizar', 'audio/carrito_aterrizar.mp3');
        this.load.audio('carrito_moviendose', 'audio/carrito_moviendose.mp3');
        this.load.audio('carrito_salta', 'audio/carrito_salta.mp3');

        this.load.audio('disparo_jugador', 'audio/disparo_jugador.mp3');
        this.load.audio('enemigo_disparo', 'audio/enemigo_disparo.mp3');
        this.load.audio('enemigo_volar', 'audio/enemigo_volar.mp3');
        this.load.audio('jugador_daño', 'audio/jugador_daño.mp3');

        this.load.audio('musica_fondo_partida', 'audio/musica_fondo_partida.mp3');
        this.load.audio('musica_menu', 'audio/musica_menu.mp3');
    }

    create ()
    {
        //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
        //  For example, you can define global animations here, so we can use them in other scenes.

        //  Move to the MainMenu. You could also swap this for a Scene Transition, such as a camera fade.
        this.scene.start('MainMenu');
    }
}
