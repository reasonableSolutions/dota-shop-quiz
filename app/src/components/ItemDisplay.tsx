import { useEffect, useState } from 'react'

type Item = {
  id: number;
  name: string;
  icon: string;
};

function ItemDisplay() {
  const [item, setItem] = useState<Item | null>(null);
  const [fillers, setFillers] = useState<Item[]>([]);

  const getItems = () => {
    fetch('/startgame')
      .then(res => res.json())
      .then(data => {
        const [chosenItem, fillerItems] = data;
        console.log(chosenItem.name);
        setItem(chosenItem);
        setFillers(fillerItems);
      });
  };

  useEffect(() => {
    getItems();
  }, []);

  if (!item) return <p>Loading...</p>;

  return (
    <div>
      <img src={`/icons/${item.icon}`} alt={item.name} />
      <ul className="itembox">
        {fillers.map(f => <img key={f.id} src={`/icons/${f.icon}`} alt={f.name} />)}
      </ul>
      <button onClick={getItems}>New item</button>
    </div>
  );
}

export default ItemDisplay