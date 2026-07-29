import { useEffect, useState } from 'react'
import ItemContainer from './ItemContainer.tsx'

export type Item = {
  id: string;
  name: string;
  icon: string;
  cost: string;
  components: string[];
  usedIn: string[];
  recipeCost: string;
  stats: string[];
  active: string[];
  passive: string[];
  fluff: string
};

const blankItem: Item = {
  id: '',
  name: '',
  icon: 'item_slot_unknown.png',
  cost: '',
  components: [],
  usedIn: [],
  recipeCost: '',
  stats: [],
  active: [],
  passive: [],
  fluff: '',
};

function ItemDisplay() {
  const [item, setItem] = useState<Item | null>(null);
  const [fillers, setFillers] = useState<Item[]>([]);
  const [selected, setSelected] = useState<Item[]>([])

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

  const answerSlots = item.recipeCost === null
    ? item.components
    : [...item.components, item.recipeCost]

  return (
    <div>
      <div>
        <img src={`/icons/${item.icon}`} alt={item.name} />
      </div>
      <ul className="item_row">
        {answerSlots.map(c => <ItemContainer key={c} item={blankItem} onClick={() => console.log("clicked")}/>)}
      </ul>
      <ul className="item_row">
        {fillers.map(f => <ItemContainer key={f.id} item={f} onClick={() => console.log("clicked")}/>)}
      </ul>
      <button onClick={getItems}>New item</button>
    </div>
  );
}

export default ItemDisplay