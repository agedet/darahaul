import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import FleetService from "@/services/fleet";

const FLEET_VEHICLES_KEY = ["fleet", "vehicles"] as const;

export const useFleetVehicles = () => {
  const queryClient = useQueryClient();

  const vehiclesQuery = useQuery({
    queryKey: FLEET_VEHICLES_KEY,
    queryFn: () => FleetService.list(),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: FLEET_VEHICLES_KEY });

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => FleetService.create(formData),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      FleetService.update(id, formData),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => FleetService.remove(id),
    onSuccess: invalidate,
  });

  return {
    vehicles: vehiclesQuery.data ?? [],
    loading: vehiclesQuery.isLoading,
    error: vehiclesQuery.error,
    refetch: () => vehiclesQuery.refetch(),
    createVehicle: (formData: FormData) => createMutation.mutateAsync(formData),
    updateVehicle: (id: string, formData: FormData) =>
      updateMutation.mutateAsync({ id, formData }),
    deleteVehicle: (id: string) => deleteMutation.mutateAsync(id),
  };
};

/** Single vehicle detail — used by the edit form. */
export const useFleetVehicle = (id?: string) => {
  return useQuery({
    queryKey: [...FLEET_VEHICLES_KEY, id],
    queryFn: () => FleetService.getById(id!),
    enabled: !!id,
  });
};
