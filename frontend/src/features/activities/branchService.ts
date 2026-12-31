// Keep this compatibility re-export if other files still import from branchService.
// ActivitiesPage imports getBranches directly from activityService to avoid duplicate definitions.
export {
  getBranches,
  type BranchOption as Branch,
} from "./activityService";
