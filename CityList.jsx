/* eslint-disable react/prop-types */

import styles from "./CityList.module.css";
import Spinner from "./Spinner";
import CityItem from "./CityItem";
import Message from "./Message";
import { useCities } from "../contexts/CitiesContext";

function CityList() {
  const { cities, isLoading } = useCities();
  if (isLoading) return <Spinner></Spinner>;

  if (cities.length === 0)
    return <Message message="Add your first city by yourself"></Message>;

  return (
    <ul className={styles.cityList}>
      {cities.map((city) => (
        <CityItem
          name={city.cityName}
          country={city.country}
          emoji={city.emoji}
          date={city.date}
          id={city.id}
          position={city.position}
          key={city.id}
        ></CityItem>
      ))}
    </ul>
  );
}

export default CityList;
