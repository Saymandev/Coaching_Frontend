import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ContentService } from '@/services/content-service';
import { useToast } from '@/hooks/use-toast';

export const useContent = (params?: { 
  batchId?: string; 
  courseId?: string; 
  search?: string; 
  type?: string;
  page?: number;
  limit?: number;
}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const resourcesQuery = useQuery({
    queryKey: ['academic-resources', params],
    queryFn: () => {
      // Use the global resource endpoint which supports full filtering and pagination
      const queryParams: any = { ...params };
      if (params?.batchId) queryParams.batchId = params.batchId;
      if (params?.courseId) queryParams.courseId = params.courseId;
      
      return ContentService.getAllResources(queryParams);
    },
  });

  const announcementsQuery = useQuery({
    queryKey: ['academic-announcements', params?.batchId],
    queryFn: () => params?.batchId ? ContentService.getAnnouncements(params.batchId) : Promise.resolve([]),
    enabled: !!params?.batchId,
  });

  const addResource = useMutation({
    mutationFn: ContentService.createResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-resources'] });
      toast({
        title: "Resource added",
        description: "The resource has been saved to the library.",
      });
    },
  });

  const deleteResource = useMutation({
    mutationFn: ContentService.deleteResource,
    onError: () => toast({ variant: 'destructive', title: 'Could not delete resource', description: 'The resource was not removed. Please try again.' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-resources'] });
      toast({
        title: "Resource deleted",
        description: "The resource has been removed from the library.",
      });
    },
  });

  return {
    resources: resourcesQuery.data?.data || [],
    pagination: resourcesQuery.data ? {
      total: resourcesQuery.data.total,
      page: resourcesQuery.data.page,
      limit: resourcesQuery.data.limit,
      totalPages: resourcesQuery.data.totalPages
    } : null,
    announcements: announcementsQuery.data || [],
    isLoading: resourcesQuery.isLoading || announcementsQuery.isLoading,
    isError: resourcesQuery.isError,
    retry: resourcesQuery.refetch,
    addResource,
    deleteResource,
  };
};
