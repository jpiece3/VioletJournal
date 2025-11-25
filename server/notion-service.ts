import { getUncachableNotionClient, getAccessToken } from './notion-client';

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
    // Get the proper access token from Replit's connector
    const authToken = await getAccessToken();
    
    // Call Notion API directly using fetch
    const apiResponse = await fetch(`https://api.notion.com/v1/databases/${DATABASE_ID}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sorts: [
          {
            property: 'Date Added',
            direction: 'descending',
          },
        ],
      }),
    });
    
    if (!apiResponse.ok) {
      const errorData = await apiResponse.json();
      throw new Error(`Notion API error: ${JSON.stringify(errorData)}`);
    }
    
    const response: any = await apiResponse.json();

    const entries: NotionJournalEntry[] = await Promise.all(
      response.results.map(async (page: any) => {
        const properties = page.properties;
        
        // Extract title - using exact property name from your database
        const titleProperty = properties['Entry Title'];
        const title = titleProperty?.title?.[0]?.plain_text || 'Untitled';
        
        // Extract date - handle both date and created_time property types
        const dateProperty = properties['Date Added'];
        let date: string;
        if (dateProperty?.type === 'date' && dateProperty?.date?.start) {
          // Date property type
          date = dateProperty.date.start;
        } else if (dateProperty?.type === 'created_time' && dateProperty?.created_time) {
          // Created time property type - extract just the date part in UTC
          date = dateProperty.created_time.split('T')[0];
        } else {
          // Fallback
          date = new Date().toISOString().split('T')[0];
        }
        
        // Extract excerpt - using exact property name
        const excerptProperty = properties['Excerpt'];
        const excerptFromProperty = excerptProperty?.rich_text?.[0]?.plain_text || '';
        
        // Fetch the actual page content (body)
        const pageContent = await getPageContent(notion, page.id);
        const content = pageContent || excerptFromProperty;
        const excerpt = excerptFromProperty || (pageContent ? pageContent.substring(0, 150) + '...' : '');
        
        // Extract tags - using exact property name
        const tagsProperty = properties['Tags'];
        const tags = tagsProperty?.multi_select?.map((tag: any) => tag.name) || [];
        
        // Extract image URL - using exact property name
        const imageProperty = properties['Image'];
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
    
    const titleProperty = properties['Entry Title'];
    const title = titleProperty?.title?.[0]?.plain_text || 'Untitled';
    
    // Extract date - handle both date and created_time property types
    const dateProperty = properties['Date Added'];
    let date: string;
    if (dateProperty?.type === 'date' && dateProperty?.date?.start) {
      // Date property type
      date = dateProperty.date.start;
    } else if (dateProperty?.type === 'created_time' && dateProperty?.created_time) {
      // Created time property type - extract just the date part in UTC
      date = dateProperty.created_time.split('T')[0];
    } else {
      // Fallback
      date = new Date().toISOString().split('T')[0];
    }
    
    const excerptProperty = properties['Excerpt'];
    const excerptFromProperty = excerptProperty?.rich_text?.[0]?.plain_text || '';
    
    // Fetch the actual page content (body)
    const pageContent = await getPageContent(notion, page.id);
    const content = pageContent || excerptFromProperty;
    const excerpt = excerptFromProperty || (pageContent ? pageContent.substring(0, 150) + '...' : '');
    
    const tagsProperty = properties['Tags'];
    const tags = tagsProperty?.multi_select?.map((tag: any) => tag.name) || [];
    
    const imageProperty = properties['Image'];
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
