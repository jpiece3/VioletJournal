import { getUncachableNotionClient } from './notion-client';

const DATABASE_ID = 'a87ca04e-1ea8-479a-b94a-0b79b8966b1b';

export interface NotionJournalEntry {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  tags: string[];
  imageUrl?: string;
}

async function getPageContent(notion: any, pageId: string): Promise<string> {
  try {
    const blocks = await notion.blocks.children.list({
      block_id: pageId,
    });
    
    // Extract text from all blocks
    const contentParts: string[] = [];
    
    for (const block of blocks.results) {
      const blockType = (block as any).type;
      const blockData = (block as any)[blockType];
      
      if (blockData?.rich_text) {
        const text = blockData.rich_text.map((rt: any) => rt.plain_text).join('');
        if (text) contentParts.push(text);
      }
    }
    
    return contentParts.join('\n\n');
  } catch (error) {
    console.error('Error fetching page content:', error);
    return '';
  }
}

export async function fetchJournalEntries(): Promise<NotionJournalEntry[]> {
  const notion = await getUncachableNotionClient();
  
  try {
    // Use the request method directly to query the database
    const response: any = await (notion as any).request({
      path: `v1/databases/${DATABASE_ID}/query`,
      method: 'POST',
      body: {
        sorts: [
          {
            property: 'Date',
            direction: 'descending',
          },
        ],
      },
    });

    const entries: NotionJournalEntry[] = await Promise.all(
      response.results.map(async (page: any) => {
        const properties = page.properties;
        
        // Extract title
        const titleProperty = properties.Title || properties.Name || properties.title || properties.name;
        const title = titleProperty?.title?.[0]?.plain_text || 'Untitled';
        
        // Extract date
        const dateProperty = properties.Date || properties.date;
        const date = dateProperty?.date?.start || new Date().toISOString().split('T')[0];
        
        // Extract excerpt from properties
        const excerptProperty = properties.Excerpt || properties.excerpt || properties.Description || properties.description;
        const excerptFromProperty = excerptProperty?.rich_text?.[0]?.plain_text || '';
        
        // Fetch the actual page content (body)
        const pageContent = await getPageContent(notion, page.id);
        const content = pageContent || excerptFromProperty;
        const excerpt = excerptFromProperty || (pageContent ? pageContent.substring(0, 150) + '...' : '');
        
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
      })
    );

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
    const excerptFromProperty = excerptProperty?.rich_text?.[0]?.plain_text || '';
    
    // Fetch the actual page content (body)
    const pageContent = await getPageContent(notion, page.id);
    const content = pageContent || excerptFromProperty;
    const excerpt = excerptFromProperty || (pageContent ? pageContent.substring(0, 150) + '...' : '');
    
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
