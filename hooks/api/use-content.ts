import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ContentService } from '@/services/content-service';
import { useToast } from '@/hooks/use-toast';

export const useContent = (batchId?: string) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const resourcesQuery = useQuery({
    queryKey: ['academic-resources', batchId],
    queryFn: () => batchId ? ContentService.getResources(batchId) : Promise.resolve([]),
    enabled: !!batchId,
  });

  const announcementsQuery = useQuery({
    queryKey: ['academic-announcements', batchId],
    queryFn: () => batchId ? ContentService.getAnnouncements(batchId) : Promise.resolve([]),
    enabled: !!batchId,
  });

  const addResource = useMutation({
    mutationFn: ContentService.createResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-resources'] });
      toast({
        title: "Matrix Synchronization",
        description: "Resource has been officially appended to the curriculum repository.",
      });
    },
  });

  const deleteResource = useMutation({
    mutationFn: ContentService.deleteResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-resources'] });
      toast({
        title: "Repository Purged",
        description: "Official resource has been removed from the academic sector.",
      });
    },
  });

  return {
    resources: resourcesQuery.data || [],
    announcements: announcementsQuery.data || [],
    isLoading: resourcesQuery.isLoading || announcementsQuery.isLoading,
    addResource,
    deleteResource,
  };
};
