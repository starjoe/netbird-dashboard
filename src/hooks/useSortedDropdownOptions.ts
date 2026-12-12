import { useMemo,useState } from "react";
import { Group } from "@/interfaces/Group";

const useSortedDropdownOptions = (
  dropdownOptions: Group[],
  values: Group[],
  isPopupOpen: boolean,
): Group[] => {
  const names = values.map((group) => group.name);
  const [order, setOrder] = useState(names);
  if (!isPopupOpen && (names.length !== order.length || names.some((name, i) => name !== order[i]))) {
    setOrder(names);
  }

  return useMemo(() => {
    const sortOrder = new Map(order.map((name, index) => [name, index]));
    return [...dropdownOptions].sort((a, b) => {
      const indexA = sortOrder.get(a.name) ?? Infinity;
      const indexB = sortOrder.get(b.name) ?? Infinity;
      return indexA - indexB;
    });
  }, [dropdownOptions, order]);
};

export default useSortedDropdownOptions;
