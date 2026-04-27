export interface AcademicResource {
  _id: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'link' | 'document';
  fileUrl: string;
  batch: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AcademicAnnouncement {
  _id: string;
  title: string;
  content: string;
  batch: string;
  createdBy: string;
  createdAt: string;
}
