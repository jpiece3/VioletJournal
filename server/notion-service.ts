import { getUncachableNotionClient } from './notion-client';

const DATABASE_ID = 'a87ca04e1ea8479ab94a0b79b8966b1b';

export interface NotionJournalEntry {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  tags: string[];
  imageUrl?: string;
}

export async function fetchJournalEntries(): Promise<NotionJournalEntry[]> {
  const notion = await getUncachableNotionClient();
  
  try {
    const response = await notion.dataSources.query({
      data_source_id: DATABASE_ID,
      sorts: [
        {
          property: 'Date',
          direction: 'descending',
        },
      ],
    });

    const entries: NotionJournalEntry[] = response.results.map((page: any) => {
      const properties = page.properties;
      
      // Extract title
      const titleProperty = properties.Title || properties.Name || properties.title || properties.name;
      const title = titleProperty?.title?.[0]?.plain_text || 'Untitled';
      
      // Extract date
      const dateProperty = properties.Date || properties.date;
      const date = dateProperty?.date?.start || new Date().toISOString().split('T')[0];
      
      // Extract excerpt
      const excerptProperty = properties.Excerpt || properties.excerpt || properties.Description || properties.description;
      const excerpt = excerptProperty?.rich_text?.[0]?.plain_text || '';
      
      // Extract content
      const contentProperty = properties.Content || properties.content || properties.Body || properties.body;
      const content = contentProperty?.rich_text?.[0]?.plain_text || excerpt;
      
      // Extract tags
      const tagsProperty = properties.Tags || properties.tags || properties.Categories || properties.categories;
      const tags = tagsProperty?.multi_select?.map((tag: any) => tag.name) || [];
      
      // Extract image URL
      const imageProperty = properties.Image || properties.image || properties.Cover || properties.cover;
      const imageUrl = imageProperty?.files?.[0]?.file?.url || 
                      imageProperty?.files?.[0]?.external?.url ||
                      page.cover?.external?.url ||
                      page.cover?.file?.url ||
                      undefined;
      
      return {
        id: page.id,
        title,
        date,
        excerpt,
        content,
        tags,
        imageUrl,
      };
    });

    return entries;
  } catch (error) {
    console.error('Error fetching from Notion:', error);
    throw error;
  }
}

export async function fetchJournalEntryById(id: string): Promise<NotionJournalEntry | null> {
  const notion = await getUncachableNotionClient();
  
  try {
    const page = await notion.pages.retrieve({ page_id: id });
    
    if (!page) return null;
    
    const properties = (page as any).properties;
    
    const titleProperty = properties.Title || properties.Name || properties.title || properties.name;
    const title = titleProperty?.title?.[0]?.plain_text || 'Untitled';
    
    const dateProperty = properties.Date || properties.date;
    const date = dateProperty?.date?.start || new Date().toISOString().split('T')[0];
    
    const excerptProperty = properties.Excerpt || properties.excerpt || properties.Description || properties.description;
    const excerpt = excerptProperty?.rich_text?.[0]?.plain_text || '';
    
    const contentProperty = properties.Content || properties.content || properties.Body || properties.body;
    const content = contentProperty?.rich_text?.[0]?.plain_text || excerpt;
    
    const tagsProperty = properties.Tags || properties.tags || properties.Categories || properties.categories;
    const tags = tagsProperty?.multi_select?.map((tag: any) => tag.name) || [];
    
    const imageProperty = properties.Image || properties.image || properties.Cover || properties.cover;
    const imageUrl = imageProperty?.files?.[0]?.file?.url || 
                    imageProperty?.files?.[0]?.external?.url ||
                    (page as any).cover?.external?.url ||
                    (page as any).cover?.file?.url ||
                    undefined;
    
    return {
      id: page.id,
      title,
      date,
      excerpt,
      content,
      tags,
      imageUrl,
    };
  } catch (error) {
    console.error('Error fetching entry from Notion:', error);
    return null;
  }
}
