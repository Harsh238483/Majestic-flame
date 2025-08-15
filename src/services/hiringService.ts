export interface RoyalPosition {
  id: string;
  title: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  isRemote: boolean;
  location: string;
  description: string;
  department: string;
}

export async function getRoyalPositions(): Promise<{ positions: RoyalPosition[]; error: string | null }> {
  try {
    // Simulated positions; replace with API integration if needed
    const positions: RoyalPosition[] = [
      {
        id: '1',
        title: 'Senior Frontend Engineer',
        employmentType: 'full-time',
        isRemote: true,
        location: 'Remote',
        description: 'Build delightful shopping experiences with React and Tailwind.',
        department: 'Engineering'
      },
      {
        id: '2',
        title: 'Product Designer',
        employmentType: 'full-time',
        isRemote: false,
        location: 'New York, NY',
        description: 'Craft elegant interfaces with a royal touch.',
        department: 'Design'
      },
      {
        id: '3',
        title: 'Customer Success Specialist',
        employmentType: 'contract',
        isRemote: true,
        location: 'Remote',
        description: 'Help our customers succeed with fast, friendly support.',
        department: 'Support'
      }
    ];
    await new Promise((r) => setTimeout(r, 400));
    return { positions, error: null };
  } catch (e: any) {
    return { positions: [], error: e?.message ?? 'Unknown error' };
  }
}

export async function checkExistingApplication(email: string): Promise<{ exists: boolean; error: string | null }> {
  try {
    await new Promise((r) => setTimeout(r, 250));
    // Demo rule: any email containing "applied" is considered existing
    const exists = /applied/i.test(email);
    return { exists, error: null };
  } catch (e: any) {
    return { exists: false, error: e?.message ?? 'Unknown error' };
  }
}

export async function submitApplication(input: {
  role: string;
  email: string;
  contactNumber: string;
  firstName?: string;
  lastName?: string;
}): Promise<{ success: boolean; error: string | null }> {
  try {
    await new Promise((r) => setTimeout(r, 600));
    if (!input.role || !input.email || !input.contactNumber) {
      return { success: false, error: 'Missing required fields' };
    }
    return { success: true, error: null };
  } catch (e: any) {
    return { success: false, error: e?.message ?? 'Unknown error' };
  }
}


