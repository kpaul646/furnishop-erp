import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function KnowledgeBasePage() {
  return (
    <GenericCRUDPage
      title="Knowledge Base"
      description="Create articles and FAQs for support"
      apiEndpoint="/extended/knowledge-base"
      queryKey="knowledge-base"
      columns={[
        { key: 'title', label: 'Article Title' },
        { key: 'category', label: 'Category' },
        { key: 'views', label: 'Views' },
        { key: 'is_published', label: 'Published', render: (v: any) => v ? 'Yes' : 'No' },
      ]}
      fields={[
        { name: 'title', label: 'Article Title', required: true },
        { name: 'category', label: 'Category' },
        { name: 'content', label: 'Content', type: 'textarea', colSpan: true },
      ]}
    />
  );
}
