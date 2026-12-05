import { ASSETS } from '../../data/assets';
import { WaveDivider } from '../common/Doodles';

export function BreatherSection() {
  return (
    <section className="breather pattern" id="mundo">
      <WaveDivider position="top" />

      <div className="wrap reveal">
        <div className="vcard">
          <img
            className="critter c-left"
            src={ASSETS.critters.breatherLeft}
            alt=""
            aria-hidden="true"
          />
          <img
            className="critter c-right"
            src={ASSETS.critters.breatherRight}
            alt=""
            aria-hidden="true"
          />
          <div className="vcard-in">
            <h2>
              Un mundo para
              <br />
              los <span>más pequeños</span>
            </h2>
            <p>elegimos cada pieza como si fuera para los nuestros ♡</p>
          </div>
        </div>
      </div>

      <WaveDivider position="bottom" />
    </section>
  );
}
