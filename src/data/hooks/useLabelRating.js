import { useState, useEffect, useCallback } from "react";
import { getLabelRatingService } from "../../services/superadmin/labelRating/crudLabelRating";

export function useLabelRating(filters) {
  return useQuery({
    queryKey: ["labelRating", filters],
    queryFn: () => getLabelRatingService(filters),
    placeholderData: keepPreviousData, 
  });
}