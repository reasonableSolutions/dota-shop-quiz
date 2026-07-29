import type {Item} from './ItemDisplay'

export default function ItemContainer({item, onClick}: {item: Item; onClick: () => void}) {
    return(
        <img src={`/icons/${item.icon}`} alt={item.name} onClick={onClick} />
    )
}