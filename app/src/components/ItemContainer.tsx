import type {Item} from './ItemDisplay'

export default function ItemContainer({item}: {item: Item}) {
    return(
        <img src={`/icons/${item.icon}`} alt={item.name} />
    )
}