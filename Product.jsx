import PageNav from "../components/PageNav";
import styles from "./Product.module.css";

export default function Product() {
  return (
    <main className={styles.product}>
      <PageNav></PageNav>
      <section>
        <img
          src="img-1.jpg"
          alt="person with dog overlooking mountain with sunset"
        />
        <div>
          <h2>About EcoPlanter</h2>
          <p>
            Smart Farming Helper is a digital tool that helps farmers adapt to
            climate change by giving them real-time advice based on weather
            data. 🌦️ The app uses live information—like temperature, humidity,
            and rainfall—to suggest the best times to plant, water, or protect
            crops. For example, if rain is expected, it might recommend skipping
            irrigation to save water, or if a heatwave is coming, it could warn
            farmers to shade their crops. By helping farmers make data-driven
            decisions, Smart Farming Helper reduces water waste, prevents crop
            loss, and supports more sustainable farming practices. 🌾 We are
            currently in the beta version, so information has to be more user
            orientd, but will become more automatic throughout later versions.
            😁
          </p>
        </div>
      </section>
    </main>
  );
}
