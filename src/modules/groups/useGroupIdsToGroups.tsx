import { uniq } from "lodash";
import { useState } from "react";
import { useGroups } from "@/contexts/GroupsProvider";
import type { Group } from "@/interfaces/Group";

export const useGroupIdsToGroups = (initial?: string[]) => {
  const { groups, isLoading } = useGroups();
  const [mappedGroups, setMappedGroups] = useState<Group[]>();
  if (!mappedGroups && !isLoading && groups && initial) {
    setMappedGroups(uniq(initial)
      .map((id) => groups.find((group) => group?.id === id))
      .filter((group): group is Group => group !== undefined));
  }
  return mappedGroups;
};
