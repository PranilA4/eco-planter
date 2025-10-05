import { Link } from "react-router-dom";
import styles from "./Homepage.module.css";
import PageNav from "../components/PageNav";

export default function Homepage() {
  return (
    <main className={styles.homepage}>
      <PageNav></PageNav>
      <section>
        <h1>
          You do not have to farm alone.
          <br />
          EcoPlanter keeps track of your farming/gardening adventures.
        </h1>
        <h2>
          A world map that finds your city, providing the best soil, day, time,
          and weather to plant your desired plants and crops.
        </h2>
        <Link to="/login" className="cta">
          Start Tracking Now
        </Link>
      </section>
    </main>
  );
}
