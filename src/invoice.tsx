import { type CSSProperties, type ChangeEvent, useRef, useState, useEffect } from 'react';
import {
    Bold,
    Download,
    Edit3,
    Eye,
    FileText,
    List,
    MessageSquare,
    MoveDown,
    MoveUp,
    Plus,
    Strikethrough,
    Table as TableIcon,
    Trash2,
    Type,
    Underline,
    RefreshCw,
} from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const RICH_TEXT_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    ['blockquote', 'code-block'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ color: [] }, { background: [] }],
    ['clean'],
  ],
};

const RICH_TEXT_FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'blockquote',
  'code-block',
  'list',
  'bullet',
  'color',
  'background',
];

type SectionKind =
  | 'documentHeader'
  | 'intro'
  | 'bulletList'
  | 'capabilities'
  | 'table'
  | 'closing'
  | 'customField'
  | 'richText';

type FieldKind = 'input' | 'textarea' | 'checkbox' | 'radio';

type TitleFormat = {
  bold?: boolean;
  color?: string;
  strike?: boolean;
  underline?: boolean;
};

type DocumentHeaderSection = {
  id: string;
  type: 'documentHeader';
  data: {
    logo: string;
    invoiceName: string;
    invoiceNameFormat?: TitleFormat;
    date: string;
  };
};

type IntroSection = {
  id: string;
  type: 'intro';
  data: {
    title: string;
    titleFormat?: TitleFormat;
    proposedBy: string;
    proposedFor: string;
  };
};

type BulletListSection = {
  id: string;
  type: 'bulletList';
  title: string;
  titleFormat?: TitleFormat;
  items: string[];
  content?: string;
};

type CapabilitySection = {
  id: string;
  type: 'capabilities';
  title: string;
  titleFormat?: TitleFormat;
  items: Array<{
    heading: string;
    description: string;
  }>;
};

type TableSection = {
  id: string;
  type: 'table';
  title: string;
  titleFormat?: TitleFormat;
  headers: string[];
  rows: string[][];
  note?: string;
};

type ClosingSection = {
    id: string;
    type: 'closing';
    data: {
        validity: string;
        regards: string;
        company: string;
        signatureLabel: string;
        signatureImage?: string;
    };
};

type CustomFieldSection = {
  id: string;
  type: 'customField';
  label: string;
  fieldKind: FieldKind;
  value: string;
  checked: boolean;
  options: string[];
};

type RichTextSection = {
  id: string;
  type: 'richText';
  title: string;
  titleFormat?: TitleFormat;
  content: string;
};

type EstimateSection =
  | DocumentHeaderSection
  | IntroSection
  | BulletListSection
  | CapabilitySection
  | TableSection
  | ClosingSection
  | CustomFieldSection
  | RichTextSection;

type EstimatePage = {
  id: string;
  title: string;
  sections: EstimateSection[];
};

const DEFAULT_LOGO =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="90" viewBox="0 0 300 90"%3E%3Crect width="300" height="90" fill="white"/%3E%3Ctext x="20" y="60" font-family="Arial, Helvetica, sans-serif" font-size="52" font-weight="900" fill="%23243447"%3EVIGOE%3C/text%3E%3Ctext x="218" y="60" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="800" fill="%2384939f"%3EAI%3C/text%3E%3C/svg%3E';

const DEFAULT_FOOTER = {
  address:
    'VIGOE AI, Old No 28, New No. 49, Bharathi Park Road No 2, Saibaba Colony, Coimbatore - 641011',
  contact: 'www.vigoe.ai | support@vigoe.ai | +91-72002 40860',
};

const DEFAULT_HEADER = {
  logo: DEFAULT_LOGO,
  invoiceName: 'ESTIMATE',
  date: '08.05.2026',
};

const INITIAL_PAGES: EstimatePage[] = [
  {
    id: 'page-1',
    title: 'Header & Introduction',
    sections: [
      {
        id: 'header-1',
        type: 'documentHeader',
        data: {
          logo: DEFAULT_LOGO,
          invoiceName: 'ESTIMATE',
          date: '08.05.2026',
        },
      },
      {
        id: 'intro-1',
        type: 'intro',
        data: {
          title: 'VIGOE Live - VIGOE VOICE DESK Plan Proposal',
          proposedBy:
            'VIGOE AI\n(A product of HOME IDEAS TECHNOLOGIES PRIVATE LIMITED)',
          proposedFor: 'Enter / edit client name here',
        },
      },
      {
        id: 'use-cases',
        type: 'bulletList',
        title: 'Client-Specific Use Cases - PRINT ON GO, Coimbatore',
        items: [
          'Handle inbound customer calls for printing inquiries and qualify leads automatically',
          'Schedule and confirm print orders, delivery timelines, and customer requirements through AI calls',
          'Answer customer questions related to pricing, designs, materials, and order status with intelligent call routing',
          'Outbound calls for payment reminders, dispatch updates, and customer feedback collection',
        ],
      },
    ],
  },
  {
    id: 'page-2',
    title: 'Services & Capabilities',
    sections: [
      {
        id: 'scope-services',
        type: 'bulletList',
        title: 'Scope of Services',
        items: [
          'AI Voice Assistant - AI-powered voice assistant to handle incoming enquiries with intelligent conversation handling.',
          'AI Query Summaries & Inbox - Detailed AI-generated summaries with centralized summary inbox access.',
          'Managed Setup & Optimization - Business license activation, initial setup, configuration, and ongoing monitoring.',
        ],
      },
      {
        id: 'key-capabilities',
        type: 'capabilities',
        title: 'Key Capabilities (VIGOE Live)',
        items: [
          {
            heading: 'Zero-Loss Lead Engagement',
            description:
              'Ensures website visitors are actively engaged through voice interaction before exiting the website.',
          },
          {
            heading: '24x7 Multilingual Voice Assistant',
            description:
              'Always-on voice assistant supporting multilingual conversations for diverse customer interactions.',
          },
          {
            heading: 'Premium Website Experience',
            description:
              'Enhances website appearance with a modern, high-tech AI voice interface, improving brand perception and trust.',
          },
          {
            heading: 'Real-Time Voice Interaction',
            description:
              'Instant voice responses without typing, forms, or chat dependency.',
          },
          {
            heading: 'Smart Lead Qualification',
            description:
              'Automatically categorizes visitor intent (Hot / Warm / Cold) for better follow-up prioritization.',
          },
          {
            heading: 'Seamless Digital Placement',
            description:
              'Operates on websites and supported social media business pages via smart voice and link-based engagement.',
          },
          {
            heading: 'Real-Time, Human-Like Responses',
            description:
              'Deliver instant voice replies with natural flow and context awareness, eliminating delays, forms, and friction.',
          },
        ],
      },
    ],
  },
  {
    id: 'page-3',
    title: 'Pricing Models',
    sections: [
      {
        id: 'pricing-live',
        type: 'table',
        title: 'Pricing & Usage Model - VIGOE LIVE (Optional)',
        headers: ['Category', 'Details'],
        rows: [
          ['Set Up Cost', '₹ 10000 + 18% GST (onetime set up cost)'],
          [
            'Pricing Model',
            'Pay-As-You-Go AI Usage (Charges apply only when customers interact)',
          ],
          ['Usage Type', 'Wallet-based model for voice assistant'],
          ['Initial Recharge', '₹ 1000 (credited to AI usage wallet post recharge)'],
          ['Usage deduction', 'Real-time automatic deduction based on actual usage'],
          ['Recharge Flexibility', 'Wallet can be recharged anytime'],
          ['Subscription', 'No monthly subscription / No lock-in'],
          ['Alerts', 'Automated alerts before wallet balance runs low'],
        ],
      },
      {
        id: 'pricing-desk',
        type: 'table',
        title: 'Pricing & Usage Model - VIGOE VOICE DESK',
        headers: ['Category', 'Details'],
        rows: [
          ['Inbound / Outbound Package', '₹ 39000 + 18% GST for 3000 Calls'],
          [
            'One-time Set Up Cost',
            '₹ 15000 (one time set up cost (Based on website content)) + 18% GST',
          ],
          ['Setup Coverage', 'Includes setup, configuration, and call infrastructure'],
          ['Post Allocated Calls', '₹ 6.50 per minute usage'],
          ['Additional Call Packages', '₹ 6.50 per minute (without setup cost)'],
          ['Virtual Number Cost', '₹ 550 / number + 18% GST'],
          ['Channel Cost', '₹ 1500 / channel + 18% GST - (2 channels needed)'],
          ['Hidden Charges', 'No additional hidden charges'],
          ['Scalability', 'Usage can be increased based on business needs'],
        ],
        note: 'Note: Unused calls roll over and can be used anytime within 3 months.',
      },
    ],
  },
  {
    id: 'page-4',
    title: 'Call Operations & Support',
    sections: [
      {
        id: 'ai-inbound',
        type: 'bulletList',
        title: 'AI Inbound Calling',
        items: [
          'AI-powered inbound voice assistant that instantly answers every incoming call without delays or missed opportunities',
          'Handles customer enquiries, support requests, order queries, and appointment bookings through natural conversation',
          'Smart call routing and intent detection to connect high-value or critical calls to the right team when needed',
          'Human-like, real-time conversation experience that eliminates IVR frustration and long wait times',
          'Automatically captures caller details, intent, and conversation insights for seamless follow-up',
          'Generates call summaries and structured reports for every interaction, ensuring complete visibility and tracking',
        ],
      },
      {
        id: 'ai-outbound',
        type: 'bulletList',
        title: 'AI Outbound Calling',
        items: [
          'AI-powered outbound calling system to automatically connect with leads and customers',
          'Supports follow-ups, enquiry qualification, reminders, and promotional outreach',
          'Intelligent conversation handling with real-time responses',
          'Call summary and reporting for every interaction',
        ],
      },
      {
        id: 'support-assistance',
        type: 'capabilities',
        title: 'Support & Assistance',
        items: [
          {
            heading: 'Dedicated Onboarding Support',
            description: 'Guided assistance during account activation and onboarding.',
          },
          {
            heading: 'Managed Initial Setup',
            description:
              'Complete setup and configuration handled by the VIGOE AI team.',
          },
          {
            heading: 'Priority Email Support',
            description: 'Faster response for support and operational queries.',
          },
          {
            heading: 'Continuous Monitoring & Optimization',
            description:
              'Ongoing performance monitoring and basic optimization support.',
          },
        ],
      },
    ],
  },
  {
    id: 'page-5',
    title: 'Terms & Requirements',
    sections: [
      {
        id: 'timeline',
        type: 'bulletList',
        title: 'Implementation Timeline',
        items: [
          'Proposal Validity: 7 days from the date of issue',
          'Account Activation: Within 1-2 working days after payment confirmation',
          'Setup & Configuration: 7-10 working days for Voice Assistant and 15-20 working days for AI inbound calls.',
          'Go-Live: Immediately after setup completion',
        ],
      },
      {
        id: 'kyc',
        type: 'bulletList',
        title: 'KYC & Business Requirements',
        items: [
          'Proof of Legal Entity: GST Certificate, Certificate of Incorporation, or Udyam Aadhaar. (The business name must match the requested display name)',
          'Website Requirement: A functional website clearly displaying the business name and address.',
        ],
      },
      {
        id: 'data-disclaimer',
        type: 'bulletList',
        title: 'Data Usage & Responsibility Disclaimer',
        items: [
          'AI responses are generated based on client-provided and approved content.',
          'VIGOE AI is not responsible for incorrect or outdated information supplied by the client.',
        ],
      },
      {
        id: 'scope-clarification',
        type: 'bulletList',
        title: 'Service Scope Clarification',
        items: [
          'VIGOE Live is a browser-based voice assistant for websites and supported digital platforms.',
          'It does not place, receive, or handle telephone calls or telephony-based interactions.',
        ],
      },
    ],
  },
  {
    id: 'page-6',
    title: 'Payment & Closing',
    sections: [
      {
        id: 'payment-details',
        type: 'table',
        title: 'Payment Details',
        headers: ['Field', 'Details'],
        rows: [
          ['ACCOUNT NAME', 'HOME IDEAS TECHNOLOGIES PRIVATE LIMITED'],
          ['BANK NAME', 'HDFC BANK'],
          ['BRANCH', 'SAIBABA COLONY'],
          ['ACCOUNT NUMBER', '50200118045944'],
          ['IFSC CODE', 'HDFC0007651'],
          ['ACCOUNT TYPE', 'CURRENT ACCOUNT'],
        ],
      },
      {
        id: 'closing',
        type: 'closing',
        data: {
          validity: 'Validity: This proposal is valid for 7 days from the date of issue.',
          regards:
            'Warm regards,\nKarthikeyan J\nVIGOE AI\nPH: +91 72002 40860\nEmail: support@vigoe.ai\nWebsite: www.vigoe.ai',
          company: 'For HOME IDEAS TECHNOLOGIES PRIVATE LIMITED',
          signatureLabel: 'VIGOE AI',
        },
      },
    ],
  },
];

const mergeInitialPages = (
  id: string,
  title: string,
  pageIndexes: number[],
): EstimatePage => ({
  id,
  title,
  sections: pageIndexes.flatMap(
    (pageIndex) => INITIAL_PAGES[pageIndex]?.sections ?? [],
  ),
});

const THREE_PAGE_INITIAL_PAGES: EstimatePage[] = [
  mergeInitialPages('page-1', 'Header, Introduction & Services', [0, 1]),
  mergeInitialPages('page-2', 'Pricing, Calling & Support', [2, 3]),
  mergeInitialPages('page-3', 'Terms, Payment & Closing', [4, 5]),
];

const SECTION_LABELS: Record<SectionKind, string> = {
  documentHeader: 'Header',
  intro: 'Introduction',
  bulletList: 'Bullet List',
  capabilities: 'Heading + Text',
  table: 'Table',
  closing: 'Closing',
  customField: 'Input Field',
  richText: 'Text Editor',
};

const ADDABLE_SECTIONS: Array<{
  type: SectionKind;
  label: string;
  icon: typeof Type;
}> = [
  { type: 'richText', label: 'Text', icon: Type },
  { type: 'table', label: 'Table', icon: TableIcon },
  { type: 'capabilities', label: 'Text Group', icon: Type },
  { type: 'customField', label: 'Input', icon: MessageSquare },
];

function makeId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function textareaRows(value: string, minimum = 1) {
  return Math.max(minimum, value.split('\n').length);
}

function createSection(type: SectionKind): EstimateSection {
  if (type === 'table') {
    return {
      id: makeId('table'),
      type,
      title: 'New Table Section',
      headers: ['Category', 'Details'],
      rows: [['New item', 'New details']],
    };
  }

  if (type === 'capabilities') {
    return {
      id: makeId('text-group'),
      type,
      title: 'New Text Group',
      items: [{ heading: 'New Heading', description: 'New description' }],
    };
  }

  if (type === 'customField') {
    return {
      id: makeId('field'),
      type,
      label: 'New input',
      fieldKind: 'input',
      value: '',
      checked: false,
      options: ['Option 1', 'Option 2'],
    };
  }

  if (type === 'intro') {
    return {
      id: makeId('intro'),
      type,
      data: {
        title: 'New Proposal Title',
        proposedBy: 'Proposed by...',
        proposedFor: 'Proposed for...',
      },
    };
  }

  if (type === 'documentHeader') {
    return {
      id: makeId('header'),
      type,
      data: {
        logo: DEFAULT_LOGO,
        invoiceName: 'ESTIMATE',
        date: '08.05.2026',
      },
    };
  }

  if (type === 'closing') {
    return {
        id: makeId('closing'),
        type,
        data: {
            validity:
                'Validity: This proposal is valid for 7 days from the date of issue.',
            regards: 'Warm regards,\nName\nCompany',
            company: 'For Company Name',
            signatureLabel: 'Authorized Signatory',
            signatureImage: undefined,
        },
    };
  }

  if (type === 'richText') {
    return {
      id: makeId('richtext'),
      type,
      title: 'New Section Title',
      content: '',
    };
  }

  return {
    id: makeId('list'),
    type: 'bulletList',
    title: 'New Section',
    items: ['New point'],
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function linesToHtml(value: string) {
  return escapeHtml(value).replace(/\n/g, '<br />');
}

function itemsToListHtml(items: string[]) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function titleFormatStyle(format?: TitleFormat): CSSProperties {
  const textDecorations = [
    format?.underline ? 'underline' : '',
    format?.strike ? 'line-through' : '',
  ].filter(Boolean);

  return {
    color: format?.color || undefined,
    fontWeight: format?.bold === false ? 400 : undefined,
    textDecoration: textDecorations.length ? textDecorations.join(' ') : undefined,
  };
}

function titleFormatHtml(value: string, format?: TitleFormat) {
  const textDecorations = [
    format?.underline ? 'underline' : '',
    format?.strike ? 'line-through' : '',
  ].filter(Boolean);
  const styles = [
    format?.color ? `color: ${escapeHtml(format.color)}` : '',
    format?.bold === false ? 'font-weight: normal' : '',
    textDecorations.length ? `text-decoration: ${textDecorations.join(' ')}` : '',
  ].filter(Boolean);

  if (!styles.length) {
    return escapeHtml(value);
  }

  return `<span style="${styles.join('; ')}">${escapeHtml(value)}</span>`;
}

function sectionToWordHtml(section: EstimateSection) {
  if (section.type === 'documentHeader') {
    return `
      <div class="doc-header">
        <img src="${section.data.logo}" />
        <div class="top-line"></div>
        <div class="header-grid">
          <div></div>
          <h1>${titleFormatHtml(section.data.invoiceName, section.data.invoiceNameFormat)}</h1>
          <p><strong>Date:</strong> ${escapeHtml(section.data.date)}</p>
        </div>
      </div>`;
  }

  if (section.type === 'intro') {
    return `
      <section>
        <h2>${titleFormatHtml(section.data.title, section.data.titleFormat)}</h2>
        <p><strong>Proposed By:</strong><br />${linesToHtml(section.data.proposedBy)}</p>
        <p><strong>Proposed For:</strong><br />${linesToHtml(section.data.proposedFor)}</p>
      </section>`;
  }

  if (section.type === 'bulletList') {
    return `
      <section>
        <h3>${titleFormatHtml(section.title, section.titleFormat)}</h3>
        ${section.content || itemsToListHtml(section.items)}
      </section>`;
  }

  if (section.type === 'capabilities') {
    return `
      <section>
        <h3>${titleFormatHtml(section.title, section.titleFormat)}</h3>
        ${section.items
          .map(
            (item) =>
              `<p><strong>${escapeHtml(item.heading)}</strong><br />${escapeHtml(
                item.description,
              )}</p>`,
          )
          .join('')}
      </section>`;
  }

  if (section.type === 'table') {
    return `
      <section>
        <h3>${titleFormatHtml(section.title, section.titleFormat)}</h3>
        <table>
          <thead><tr>${section.headers
            .map((header) => `<th>${escapeHtml(header)}</th>`)
            .join('')}</tr></thead>
          <tbody>${section.rows
            .map(
              (row) =>
                `<tr>${row
                  .map((cell) => `<td>${escapeHtml(cell)}</td>`)
                  .join('')}</tr>`,
            )
            .join('')}</tbody>
        </table>
        ${section.note ? `<p class="note">${escapeHtml(section.note)}</p>` : ''}
      </section>`;
  }

  if (section.type === 'customField') {
    return `<section><p><strong>${escapeHtml(section.label)}:</strong> ${escapeHtml(
      section.fieldKind === 'checkbox'
        ? section.checked
          ? 'Yes'
          : 'No'
        : section.value,
    )}</p></section>`;
  }

  if (section.type === 'richText') {
    return `
      <section>
        <h3>${titleFormatHtml(section.title, section.titleFormat)}</h3>
        <div>${section.content}</div>
      </section>`;
  }

  return `
    <section class="closing">
      <p><strong>${escapeHtml(section.data.validity)}</strong></p>
      <p>${linesToHtml(section.data.regards)}</p>
      <div class="signature">
        <strong>${escapeHtml(section.data.company)}</strong>
        ${section.data.signatureImage ? `<div><img src="${section.data.signatureImage}" style="max-height:64px; display:block; margin:8px 0;"/></div>` : '<div class="signature-line"></div>'}
        <strong>${escapeHtml(section.data.signatureLabel)}</strong>
      </div>
    </section>`;
}

export default function InvoiceGenerator() {
  const [pages, setPages] = useState<EstimatePage[]>(THREE_PAGE_INITIAL_PAGES);
  const [footer, setFooter] = useState(DEFAULT_FOOTER);
  const [isPreview, setIsPreview] = useState(false);
  const [editingRichText, setEditingRichText] = useState<string | null>(null);
  const [editingBulletList, setEditingBulletList] = useState<string | null>(null);
  const [activeTitleEditor, setActiveTitleEditor] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement | null>(null);
  const [resetEnabled, setResetEnabled] = useState<boolean>(true);

  // Ensure no pickers are left expanded on mount and avoid interfering with
  // Quill's own click handlers when selecting a color.
  useEffect(() => {
    // remove any expanded pickers on mount
    document.querySelectorAll('.ql-picker.ql-expanded').forEach((el) => {
      el.classList.remove('ql-expanded');
    });

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest('.title-format-editor')) {
        setActiveTitleEditor(null);
      }

      // If click is inside a picker, toolbar, or editor, don't close pickers
      if (
        target.closest('.ql-picker') ||
        target.closest('.ql-toolbar') ||
        target.closest('.ql-editor')
      )
        return;
      document.querySelectorAll('.ql-picker.ql-expanded').forEach((el) => {
        el.classList.remove('ql-expanded');
      });
    };

    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const firstHeader =
    pages
      .flatMap((page) => page.sections)
      .find((section): section is DocumentHeaderSection => section.type === 'documentHeader')
      ?.data ?? DEFAULT_HEADER;

  const updateSection = (
    pageId: string,
    sectionId: string,
    updater: (section: EstimateSection) => EstimateSection,
  ) => {
    setPages((currentPages) =>
      currentPages.map((page) =>
        page.id === pageId
          ? {
              ...page,
              sections: page.sections.map((section) =>
                section.id === sectionId ? updater(section) : section,
              ),
            }
          : page,
      ),
    );
  };

  const deleteSection = (pageId: string, sectionId: string) => {
    setPages((currentPages) =>
      currentPages.map((page) =>
        page.id === pageId
          ? {
              ...page,
              sections: page.sections.filter((section) => section.id !== sectionId),
            }
          : page,
      ),
    );
  };

  const moveSection = (pageId: string, sectionIndex: number, direction: -1 | 1) => {
    setPages((currentPages) =>
      currentPages.map((page) => {
        if (page.id !== pageId) {
          return page;
        }

        const targetIndex = sectionIndex + direction;
        if (targetIndex < 0 || targetIndex >= page.sections.length) {
          return page;
        }

        const sections = [...page.sections];
        [sections[sectionIndex], sections[targetIndex]] = [
          sections[targetIndex],
          sections[sectionIndex],
        ];
        return { ...page, sections };
      }),
    );
  };

  const addSection = (pageId: string, afterIndex: number, type: SectionKind) => {
    setPages((currentPages) =>
      currentPages.map((page) => {
        if (page.id !== pageId) {
          return page;
        }

        const sections = [...page.sections];
        sections.splice(afterIndex + 1, 0, createSection(type));
        return { ...page, sections };
      }),
    );
  };

  const updateLogoFromFile = (
    event: ChangeEvent<HTMLInputElement>,
    pageId: string,
    section: DocumentHeaderSection,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateSection(pageId, section.id, (currentSection) =>
        currentSection.type === 'documentHeader'
          ? {
              ...currentSection,
              data: { ...currentSection.data, logo: String(reader.result) },
            }
          : currentSection,
      );
    };
    reader.readAsDataURL(file);
  };

  const updateSignatureFromFile = (
      event: ChangeEvent<HTMLInputElement>,
      pageId: string,
      section: ClosingSection
  ) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
          updateSection(pageId, section.id, (currentSection) =>
              currentSection.type === 'closing'
                  ? {
                        ...currentSection,
                        data: {
                            ...currentSection.data,
                            signatureImage: String(reader.result),
                        },
                    }
                  : currentSection
          );
      };
      reader.readAsDataURL(file);
  };

  const renderTitleEditor = ({
    editorKey,
    value,
    format,
    onValueChange,
    onFormatChange,
    className,
    wrapperClassName = 'relative w-full',
  }: {
    editorKey: string;
    value: string;
    format?: TitleFormat;
    onValueChange: (value: string) => void;
    onFormatChange: (format: TitleFormat) => void;
    className: string;
    wrapperClassName?: string;
  }) => {
    const isActive = activeTitleEditor === editorKey && !isPreview;
    const isBold = format?.bold !== false;

    const setFormat = (nextFormat: TitleFormat) => {
      onFormatChange(nextFormat);
    };

    return (
      <div className={wrapperClassName}>
        {isActive && (
          <div className="editor-control title-format-editor absolute -top-11 left-0 z-30 flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
            <button
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setFormat({ ...format, bold: isBold ? false : true })}
              className={`rounded p-1.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 ${
                isBold ? 'bg-indigo-50 text-indigo-700' : ''
              }`}
              title="Bold"
              type="button"
            >
              <Bold size={14} />
            </button>
            <button
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setFormat({ ...format, strike: !format?.strike })}
              className={`rounded p-1.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 ${
                format?.strike ? 'bg-indigo-50 text-indigo-700' : ''
              }`}
              title="Strikethrough"
              type="button"
            >
              <Strikethrough size={14} />
            </button>
            <button
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setFormat({ ...format, underline: !format?.underline })}
              className={`rounded p-1.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 ${
                format?.underline ? 'bg-indigo-50 text-indigo-700' : ''
              }`}
              title="Underline"
              type="button"
            >
              <Underline size={14} />
            </button>
            <input
              type="color"
              value={format?.color || '#1f2937'}
              onMouseDown={(event) => event.stopPropagation()}
              onChange={(event) => setFormat({ ...format, color: event.target.value })}
              className="h-7 w-8 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              title="Title color"
            />
            {format?.color && (
              <button
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  const { color, ...rest } = format;
                  setFormat(rest);
                }}
                className="rounded px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
                type="button"
              >
                Clear
              </button>
            )}
          </div>
        )}
        <input
          disabled={isPreview}
          className={`${className} title-format-editor`}
          style={titleFormatStyle(format)}
          value={value}
          onClick={() => setActiveTitleEditor(editorKey)}
          onFocus={() => setActiveTitleEditor(editorKey)}
          onChange={(event) => onValueChange(event.target.value)}
        />
      </div>
    );
  };

  const exportPDF = async () => {
    if (!printRef.current) {
      return;
    }

    document.body.classList.add('exporting');
    const pageElements = Array.from(
      printRef.current.querySelectorAll<HTMLElement>('[data-estimate-page="true"]'),
    );
    const pdf = new jsPDF('p', 'mm', 'a4');

    try {
      for (const [index, pageElement] of pageElements.entries()) {
        const canvas = await html2canvas(pageElement, {
          backgroundColor: '#ffffff',
          scale: 2,
          useCORS: true,
        });
        const imgData = canvas.toDataURL('image/png');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        if (index > 0) {
          pdf.addPage();
        }

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save('VIGOE_Estimate.pdf');
    } finally {
      document.body.classList.remove('exporting');
    }
  };

  const exportWord = () => {
    const pageHtml = pages
      .map(
        (page) => `
          <div class="page">
            ${page.sections.map(sectionToWordHtml).join('')}
            <footer>
              <strong>${escapeHtml(footer.address)}</strong><br />
              ${escapeHtml(footer.contact)}
            </footer>
          </div>`,
      )
      .join('');

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            @page { size: A4; margin: 18mm; }
            body { font-family: "Times New Roman", serif; color: #243447; }
            .page { page-break-after: always; min-height: 260mm; position: relative; }
            .doc-header img { width: 160px; float: right; }
            .top-line { clear: both; border-top: 2px solid #243447; margin-top: 72px; }
            .header-grid { display: table; width: 100%; }
            .header-grid > * { display: table-cell; width: 33%; }
            h1 { text-align: center; font-size: 18px; margin: 8px 0 28px; }
            h2 { font-size: 20px; margin: 18px 0 8px; }
            h3 { font-size: 15px; margin: 14px 0 8px; }
            p, li, td, th { font-size: 13px; line-height: 1.25; }
            table { width: 100%; border-collapse: collapse; margin: 8px 0 12px; }
            th { background: #2f5f91; color: white; }
            td, th { border: 1px solid #222; padding: 5px 7px; }
            .note { color: #cc0000; font-weight: bold; }
            .signature { text-align: right; margin-top: 44px; }
            .signature-line { height: 48px; }
            footer { position: fixed; left: 0; bottom: 0; width: 100vw; background: #1f426b; color: white; text-align: center; padding: 8px 0; font-size: 13px; margin: 0; box-sizing: border-box; z-index: 9999; }
          </style>
        </head>
        <body>${pageHtml}</body>
      </html>`;

    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'VIGOE_Estimate.doc';
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderSection = (
    page: EstimatePage,
    section: EstimateSection,
    sectionIndex: number,
  ) => {
    const sectionControls = (
      <div className="editor-control absolute -left-11 top-0 flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={() => moveSection(page.id, sectionIndex, -1)}
          className="rounded border bg-white p-1 text-slate-600 shadow-sm hover:text-indigo-700"
          title="Move up"
          type="button"
        >
          <MoveUp size={14} />
        </button>
        <button
          onClick={() => moveSection(page.id, sectionIndex, 1)}
          className="rounded border bg-white p-1 text-slate-600 shadow-sm hover:text-indigo-700"
          title="Move down"
          type="button"
        >
          <MoveDown size={14} />
        </button>
        <button
          onClick={() => deleteSection(page.id, section.id)}
          className="rounded border bg-white p-1 text-red-600 shadow-sm hover:bg-red-50"
          title="Delete section"
          type="button"
        >
          <Trash2 size={14} />
        </button>
      </div>
    );

    return (
        <div key={section.id} className="group relative mb-3">
            {!isPreview && sectionControls}

            {section.type === 'documentHeader' && (
                <div className="mb-5 font-serif">
                    <div className="flex justify-end">
                        <div className="w-64">
                            <img
                                src={section.data.logo}
                                alt="VIGOE AI"
                                className="ml-auto h-16 max-w-full object-contain"
                                crossOrigin="anonymous"
                            />
                            {!isPreview && (
                                <div className="editor-control mt-2 flex flex-col gap-1">
                                    <input
                                        className="w-full border border-dashed border-slate-300 p-1 text-xs outline-none"
                                        value={section.data.logo}
                                        placeholder="Logo URL"
                                        onChange={(event) =>
                                            updateSection(
                                                page.id,
                                                section.id,
                                                (currentSection) =>
                                                    currentSection.type ===
                                                    'documentHeader'
                                                        ? {
                                                              ...currentSection,
                                                              data: {
                                                                  ...currentSection.data,
                                                                  logo: event
                                                                      .target
                                                                      .value,
                                                              },
                                                          }
                                                        : currentSection
                                            )
                                        }
                                    />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="text-xs"
                                        onChange={(event) =>
                                            updateLogoFromFile(
                                                event,
                                                page.id,
                                                section
                                            )
                                        }
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="mt-1 border-t-2 border-slate-700 pt-2">
                        <div className="grid grid-cols-3 items-start">
                            <div />
                            {renderTitleEditor({
                                editorKey: `${section.id}-invoice-name`,
                                value: section.data.invoiceName,
                                format: section.data.invoiceNameFormat,
                                className:
                                    'mx-auto w-full bg-transparent text-center text-[18px] font-bold text-slate-800 outline-none',
                                onValueChange: (value) =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type ===
                                            'documentHeader'
                                                ? {
                                                      ...currentSection,
                                                      data: {
                                                          ...currentSection.data,
                                                          invoiceName: value,
                                                      },
                                                  }
                                                : currentSection
                                    ),
                                onFormatChange: (format) =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type ===
                                            'documentHeader'
                                                ? {
                                                      ...currentSection,
                                                      data: {
                                                          ...currentSection.data,
                                                          invoiceNameFormat:
                                                              format,
                                                      },
                                                  }
                                                : currentSection
                                    ),
                            })}
                            <label className="flex justify-end gap-1 text-[12px] font-bold">
                                Date:
                                <input
                                    disabled={isPreview}
                                    className="w-24 bg-transparent outline-none"
                                    value={section.data.date}
                                    onChange={(event) =>
                                        updateSection(
                                            page.id,
                                            section.id,
                                            (currentSection) =>
                                                currentSection.type ===
                                                'documentHeader'
                                                    ? {
                                                          ...currentSection,
                                                          data: {
                                                              ...currentSection.data,
                                                              date: event.target
                                                                  .value,
                                                          },
                                                      }
                                                    : currentSection
                                        )
                                    }
                                />
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {section.type === 'intro' && (
                <div className="font-serif">
                    {renderTitleEditor({
                        editorKey: `${section.id}-intro-title`,
                        value: section.data.title,
                        format: section.data.titleFormat,
                        className:
                            'mb-1 w-full bg-transparent text-[20px] font-bold text-slate-800 outline-none',
                        onValueChange: (value) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'intro'
                                        ? {
                                              ...currentSection,
                                              data: {
                                                  ...currentSection.data,
                                                  title: value,
                                              },
                                          }
                                        : currentSection
                            ),
                        onFormatChange: (format) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'intro'
                                        ? {
                                              ...currentSection,
                                              data: {
                                                  ...currentSection.data,
                                                  titleFormat: format,
                                              },
                                          }
                                        : currentSection
                            ),
                    })}
                    <div className="mb-3 max-w-[430px]">
                        <div className="text-[12px] font-bold">
                            Proposed By:
                        </div>
                        <textarea
                            disabled={isPreview}
                            className="w-full resize-none bg-transparent text-[12px] font-semibold leading-tight outline-none"
                            rows={textareaRows(section.data.proposedBy, 2)}
                            value={section.data.proposedBy}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'intro'
                                            ? {
                                                  ...currentSection,
                                                  data: {
                                                      ...currentSection.data,
                                                      proposedBy:
                                                          event.target.value,
                                                  },
                                              }
                                            : currentSection
                                )
                            }
                        />
                    </div>
                    <div className="max-w-40">
                        <div className="text-[12px] font-bold">
                            Proposed For:
                        </div>
                        <textarea
                            disabled={isPreview}
                            className="w-full resize-none bg-transparent text-[12px] font-semibold leading-tight outline-none"
                            rows={textareaRows(section.data.proposedFor, 3)}
                            value={section.data.proposedFor}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'intro'
                                            ? {
                                                  ...currentSection,
                                                  data: {
                                                      ...currentSection.data,
                                                      proposedFor:
                                                          event.target.value,
                                                  },
                                              }
                                            : currentSection
                                )
                            }
                        />
                    </div>
                </div>
            )}

            {section.type === 'bulletList' && (
                <div className="font-serif group">
                    <div className="flex items-center justify-between mb-3">
                        {renderTitleEditor({
                            editorKey: `${section.id}-bullet-title`,
                            value: section.title,
                            format: section.titleFormat,
                            wrapperClassName: 'relative flex-1',
                            className:
                                'w-full bg-transparent text-[14px] font-bold text-slate-800 outline-none border-b border-slate-300 pb-2',
                            onValueChange: (value) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'bulletList'
                                            ? {
                                                  ...currentSection,
                                                  title: value,
                                              }
                                            : currentSection
                                ),
                            onFormatChange: (format) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'bulletList'
                                            ? {
                                                  ...currentSection,
                                                  titleFormat: format,
                                              }
                                            : currentSection
                                ),
                        })}
                        {!isPreview && (
                            <button
                                onClick={() => setEditingBulletList(section.id)}
                                className="ml-3 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded border border-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                                type="button"
                            >
                                Edit
                            </button>
                        )}
                        {editingBulletList === section.id && (
                            <button
                                onClick={() => setEditingBulletList(null)}
                                className="ml-3 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200"
                                type="button"
                            >
                                Done
                            </button>
                        )}
                    </div>

                    {editingBulletList === section.id && (
                        <ReactQuill
                            theme="snow"
                            value={
                                section.content ||
                                itemsToListHtml(section.items)
                            }
                            onChange={(content) => {
                                const tempDiv = document.createElement('div');
                                tempDiv.innerHTML = content;
                                const listItems = Array.from(
                                    tempDiv.querySelectorAll('li')
                                ).map((li) => li.textContent || '');
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'bulletList'
                                            ? {
                                                  ...currentSection,
                                                  content,
                                                  items:
                                                      listItems.length > 0
                                                          ? listItems
                                                          : [''],
                                              }
                                            : currentSection
                                );
                            }}
                            className="bg-white rounded mb-2"
                            modules={RICH_TEXT_MODULES}
                            formats={RICH_TEXT_FORMATS}
                        />
                    )}

                    {editingBulletList !== section.id &&
                        (section.content ? (
                            <div
                                className="formatted-rich-text text-[12px] font-semibold leading-tight"
                                dangerouslySetInnerHTML={{
                                    __html: section.content,
                                }}
                            />
                        ) : (
                            <ul className="ml-5 list-disc space-y-1">
                                {section.items.map((item, itemIndex) => (
                                    <li
                                        key={`${section.id}-${itemIndex}`}
                                        className="pl-1"
                                    >
                                        <p className="text-[12px] font-semibold leading-tight">
                                            {item}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ))}
                </div>
            )}

            {section.type === 'capabilities' && (
                <div className="font-serif">
                    {renderTitleEditor({
                        editorKey: `${section.id}-capabilities-title`,
                        value: section.title,
                        format: section.titleFormat,
                        className:
                            'mb-1.5 w-full bg-transparent text-[14px] font-bold text-slate-800 outline-none',
                        onValueChange: (value) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'capabilities'
                                        ? { ...currentSection, title: value }
                                        : currentSection
                            ),
                        onFormatChange: (format) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'capabilities'
                                        ? {
                                              ...currentSection,
                                              titleFormat: format,
                                          }
                                        : currentSection
                            ),
                    })}
                    <div className="space-y-2">
                        {section.items.map((item, itemIndex) => (
                            <div
                                key={`${section.id}-${itemIndex}`}
                                className="flex gap-2"
                            >
                                <div className="flex-1">
                                    <input
                                        disabled={isPreview}
                                        className="w-full bg-transparent text-[13px] font-bold leading-tight text-slate-800 outline-none"
                                        value={item.heading}
                                        onChange={(event) =>
                                            updateSection(
                                                page.id,
                                                section.id,
                                                (currentSection) =>
                                                    currentSection.type ===
                                                    'capabilities'
                                                        ? {
                                                              ...currentSection,
                                                              items: currentSection.items.map(
                                                                  (
                                                                      currentItem,
                                                                      index
                                                                  ) =>
                                                                      index ===
                                                                      itemIndex
                                                                          ? {
                                                                                ...currentItem,
                                                                                heading:
                                                                                    event
                                                                                        .target
                                                                                        .value,
                                                                            }
                                                                          : currentItem
                                                              ),
                                                          }
                                                        : currentSection
                                            )
                                        }
                                    />
                                    <textarea
                                        disabled={isPreview}
                                        className="w-full resize-none bg-transparent text-[12px] font-semibold leading-tight outline-none"
                                        rows={textareaRows(item.description)}
                                        value={item.description}
                                        onChange={(event) =>
                                            updateSection(
                                                page.id,
                                                section.id,
                                                (currentSection) =>
                                                    currentSection.type ===
                                                    'capabilities'
                                                        ? {
                                                              ...currentSection,
                                                              items: currentSection.items.map(
                                                                  (
                                                                      currentItem,
                                                                      index
                                                                  ) =>
                                                                      index ===
                                                                      itemIndex
                                                                          ? {
                                                                                ...currentItem,
                                                                                description:
                                                                                    event
                                                                                        .target
                                                                                        .value,
                                                                            }
                                                                          : currentItem
                                                              ),
                                                          }
                                                        : currentSection
                                            )
                                        }
                                    />
                                </div>
                                {!isPreview && (
                                    <button
                                        className="editor-control text-slate-300 hover:text-red-600"
                                        onClick={() =>
                                            updateSection(
                                                page.id,
                                                section.id,
                                                (currentSection) =>
                                                    currentSection.type ===
                                                    'capabilities'
                                                        ? {
                                                              ...currentSection,
                                                              items: currentSection.items.filter(
                                                                  (_, index) =>
                                                                      index !==
                                                                      itemIndex
                                                              ),
                                                          }
                                                        : currentSection
                                            )
                                        }
                                        type="button"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    {!isPreview && (
                        <button
                            onClick={() =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'capabilities'
                                            ? {
                                                  ...currentSection,
                                                  items: [
                                                      ...currentSection.items,
                                                      {
                                                          heading:
                                                              'New Heading',
                                                          description:
                                                              'New description...',
                                                      },
                                                  ],
                                              }
                                            : currentSection
                                )
                            }
                            className="editor-control mt-2 flex items-center gap-1 text-xs font-bold text-indigo-700"
                            type="button"
                        >
                            <Plus size={14} /> Add Item
                        </button>
                    )}
                </div>
            )}

            {section.type === 'table' && (
                <div className="font-serif">
                    {renderTitleEditor({
                        editorKey: `${section.id}-table-title`,
                        value: section.title,
                        format: section.titleFormat,
                        className:
                            'mb-1.5 w-full bg-transparent text-[14px] font-bold text-slate-800 outline-none',
                        onValueChange: (value) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'table'
                                        ? { ...currentSection, title: value }
                                        : currentSection
                            ),
                        onFormatChange: (format) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'table'
                                        ? {
                                              ...currentSection,
                                              titleFormat: format,
                                          }
                                        : currentSection
                            ),
                    })}
                    <table className="w-full border-collapse text-[12px]">
                        <thead>
                            <tr className="bg-[#2f5f91] text-white">
                                {section.headers.map((header, headerIndex) => (
                                    <th
                                        key={`${section.id}-header-${headerIndex}`}
                                        className="border border-slate-800 p-1 text-left"
                                    >
                                        <input
                                            disabled={isPreview}
                                            className="w-full bg-transparent text-center font-bold outline-none"
                                            value={header}
                                            onChange={(event) =>
                                                updateSection(
                                                    page.id,
                                                    section.id,
                                                    (currentSection) =>
                                                        currentSection.type ===
                                                        'table'
                                                            ? {
                                                                  ...currentSection,
                                                                  headers:
                                                                      currentSection.headers.map(
                                                                          (
                                                                              currentHeader,
                                                                              index
                                                                          ) =>
                                                                              index ===
                                                                              headerIndex
                                                                                  ? event
                                                                                        .target
                                                                                        .value
                                                                                  : currentHeader
                                                                      ),
                                                              }
                                                            : currentSection
                                                )
                                            }
                                        />
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {section.rows.map((row, rowIndex) => (
                                <tr
                                    key={`${section.id}-row-${rowIndex}`}
                                    className="odd:bg-slate-100"
                                >
                                    {row.map((cell, cellIndex) => (
                                        <td
                                            key={`${section.id}-cell-${rowIndex}-${cellIndex}`}
                                            className="border border-slate-800 p-1 align-top"
                                        >
                                            <textarea
                                                disabled={isPreview}
                                                className={`w-full resize-none bg-transparent leading-tight outline-none ${
                                                    cellIndex === 0
                                                        ? 'font-bold'
                                                        : 'font-semibold'
                                                }`}
                                                rows={textareaRows(cell)}
                                                value={cell}
                                                onChange={(event) =>
                                                    updateSection(
                                                        page.id,
                                                        section.id,
                                                        (currentSection) =>
                                                            currentSection.type ===
                                                            'table'
                                                                ? {
                                                                      ...currentSection,
                                                                      rows: currentSection.rows.map(
                                                                          (
                                                                              currentRow,
                                                                              rIndex
                                                                          ) =>
                                                                              rIndex ===
                                                                              rowIndex
                                                                                  ? currentRow.map(
                                                                                        (
                                                                                            currentCell,
                                                                                            cIndex
                                                                                        ) =>
                                                                                            cIndex ===
                                                                                            cellIndex
                                                                                                ? event
                                                                                                      .target
                                                                                                      .value
                                                                                                : currentCell
                                                                                    )
                                                                                  : currentRow
                                                                      ),
                                                                  }
                                                                : currentSection
                                                    )
                                                }
                                            />
                                        </td>
                                    ))}
                                    {!isPreview && (
                                        <td className="editor-control border border-transparent pl-1">
                                            <button
                                                className="text-slate-300 hover:text-red-600"
                                                onClick={() =>
                                                    updateSection(
                                                        page.id,
                                                        section.id,
                                                        (currentSection) =>
                                                            currentSection.type ===
                                                            'table'
                                                                ? {
                                                                      ...currentSection,
                                                                      rows: currentSection.rows.filter(
                                                                          (
                                                                              _,
                                                                              index
                                                                          ) =>
                                                                              index !==
                                                                              rowIndex
                                                                      ),
                                                                  }
                                                                : currentSection
                                                    )
                                                }
                                                type="button"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {section.note !== undefined && (
                        <textarea
                            disabled={isPreview}
                            className="mt-1 w-full resize-none bg-transparent text-[12px] font-bold leading-tight text-red-600 outline-none"
                            rows={textareaRows(section.note)}
                            value={section.note}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'table'
                                            ? {
                                                  ...currentSection,
                                                  note: event.target.value,
                                              }
                                            : currentSection
                                )
                            }
                        />
                    )}
                    {!isPreview && (
                        <div className="editor-control mt-2 flex gap-3">
                            <button
                                onClick={() =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type === 'table'
                                                ? {
                                                      ...currentSection,
                                                      rows: [
                                                          ...currentSection.rows,
                                                          new Array(
                                                              currentSection
                                                                  .headers
                                                                  .length
                                                          ).fill(''),
                                                      ],
                                                  }
                                                : currentSection
                                    )
                                }
                                className="flex items-center gap-1 text-xs font-bold text-indigo-700"
                                type="button"
                            >
                                <Plus size={14} /> Add Row
                            </button>
                            <button
                                onClick={() =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type === 'table'
                                                ? {
                                                      ...currentSection,
                                                      note:
                                                          currentSection.note ??
                                                          'Note: ',
                                                  }
                                                : currentSection
                                    )
                                }
                                className="text-xs font-bold text-indigo-700"
                                type="button"
                            >
                                Add Note
                            </button>
                        </div>
                    )}
                </div>
            )}

            {section.type === 'customField' && (
                <div className="font-serif">
                    <div className="flex flex-wrap items-center gap-3">
                        <input
                            disabled={isPreview}
                            className="min-w-40 bg-transparent text-[14px] font-bold outline-none"
                            value={section.label}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'customField'
                                            ? {
                                                  ...currentSection,
                                                  label: event.target.value,
                                              }
                                            : currentSection
                                )
                            }
                        />
                        {!isPreview && (
                            <select
                                className="editor-control rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                value={section.fieldKind}
                                onChange={(event) =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type ===
                                            'customField'
                                                ? {
                                                      ...currentSection,
                                                      fieldKind: event.target
                                                          .value as FieldKind,
                                                  }
                                                : currentSection
                                    )
                                }
                            >
                                <option value="input">Input box</option>
                                <option value="textarea">Message box</option>
                                <option value="checkbox">Checkbox</option>
                                <option value="radio">Radio buttons</option>
                            </select>
                        )}
                    </div>
                    {section.fieldKind === 'textarea' && (
                        <textarea
                            disabled={isPreview}
                            className="mt-2 min-h-20 w-full resize-y rounded border border-slate-300 p-2 outline-none"
                            value={section.value}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'customField'
                                            ? {
                                                  ...currentSection,
                                                  value: event.target.value,
                                              }
                                            : currentSection
                                )
                            }
                        />
                    )}
                    {section.fieldKind === 'input' && (
                        <input
                            disabled={isPreview}
                            className="mt-2 w-full rounded border border-slate-300 p-2 outline-none"
                            value={section.value}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'customField'
                                            ? {
                                                  ...currentSection,
                                                  value: event.target.value,
                                              }
                                            : currentSection
                                )
                            }
                        />
                    )}
                    {section.fieldKind === 'checkbox' && (
                        <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
                            <input
                                disabled={isPreview}
                                type="checkbox"
                                checked={section.checked}
                                onChange={(event) =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type ===
                                            'customField'
                                                ? {
                                                      ...currentSection,
                                                      checked:
                                                          event.target.checked,
                                                  }
                                                : currentSection
                                    )
                                }
                            />
                            {section.value || 'Selected'}
                        </label>
                    )}
                    {section.fieldKind === 'radio' && (
                        <div className="mt-2 space-y-1">
                            {!isPreview && (
                                <input
                                    className="editor-control mb-1 w-full rounded border border-dashed border-slate-300 p-1 text-xs outline-none"
                                    value={section.options.join(', ')}
                                    onChange={(event) =>
                                        updateSection(
                                            page.id,
                                            section.id,
                                            (currentSection) =>
                                                currentSection.type ===
                                                'customField'
                                                    ? {
                                                          ...currentSection,
                                                          options:
                                                              event.target.value
                                                                  .split(',')
                                                                  .map(
                                                                      (
                                                                          option
                                                                      ) =>
                                                                          option.trim()
                                                                  )
                                                                  .filter(
                                                                      Boolean
                                                                  ),
                                                      }
                                                    : currentSection
                                        )
                                    }
                                />
                            )}
                            {section.options.map((option) => (
                                <label
                                    key={option}
                                    className="flex items-center gap-2 text-sm font-semibold"
                                >
                                    <input
                                        disabled={isPreview}
                                        type="radio"
                                        checked={section.value === option}
                                        onChange={() =>
                                            updateSection(
                                                page.id,
                                                section.id,
                                                (currentSection) =>
                                                    currentSection.type ===
                                                    'customField'
                                                        ? {
                                                              ...currentSection,
                                                              value: option,
                                                          }
                                                        : currentSection
                                            )
                                        }
                                    />
                                    {option}
                                </label>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {section.type === 'closing' && (
                <div className="font-serif">
                    <textarea
                        disabled={isPreview}
                        className="mb-4 w-full resize-none bg-transparent text-[13px] font-semibold leading-tight outline-none"
                        rows={textareaRows(section.data.validity)}
                        value={section.data.validity}
                        onChange={(event) =>
                            updateSection(
                                page.id,
                                section.id,
                                (currentSection) =>
                                    currentSection.type === 'closing'
                                        ? {
                                              ...currentSection,
                                              data: {
                                                  ...currentSection.data,
                                                  validity: event.target.value,
                                              },
                                          }
                                        : currentSection
                            )
                        }
                    />
                    <div className="grid grid-cols-2 gap-8">
                        <textarea
                            disabled={isPreview}
                            className="resize-none bg-transparent text-[13px] font-semibold leading-tight outline-none"
                            rows={textareaRows(section.data.regards, 6)}
                            value={section.data.regards}
                            onChange={(event) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'closing'
                                            ? {
                                                  ...currentSection,
                                                  data: {
                                                      ...currentSection.data,
                                                      regards:
                                                          event.target.value,
                                                  },
                                              }
                                            : currentSection
                                )
                            }
                        />
                        <div className="text-center">
                            <input
                                disabled={isPreview}
                                className="w-full bg-transparent text-center text-[13px] font-bold outline-none"
                                value={section.data.company}
                                onChange={(event) =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type === 'closing'
                                                ? {
                                                      ...currentSection,
                                                      data: {
                                                          ...currentSection.data,
                                                          company:
                                                              event.target
                                                                  .value,
                                                      },
                                                  }
                                                : currentSection
                                    )
                                }
                            />
                            <div className="mx-auto my-4 w-40 text-xs italic text-slate-300">
                                <div className="relative h-20 w-40">
                                    {section.data.signatureImage ? (
                                        <img
                                            src={section.data.signatureImage}
                                            alt="Signature"
                                            className="absolute inset-0 m-auto max-h-full max-w-full object-contain"
                                            crossOrigin="anonymous"
                                        />
                                    ) : (
                                        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 mx-auto h-0 w-40 border-b border-slate-300 text-xs italic text-slate-300" />
                                    )}
                                </div>

                                {!isPreview && (
                                    <div className="mt-2 text-center">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="mx-auto block text-xs"
                                            onChange={(e) =>
                                                updateSignatureFromFile(
                                                    e,
                                                    page.id,
                                                    section
                                                )
                                            }
                                        />
                                        {section.data.signatureImage && (
                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateSection(
                                                            page.id,
                                                            section.id,
                                                            (currentSection) =>
                                                                currentSection.type ===
                                                                'closing'
                                                                    ? {
                                                                          ...currentSection,
                                                                          data: {
                                                                              ...currentSection.data,
                                                                              signatureImage:
                                                                                  undefined,
                                                                          },
                                                                      }
                                                                    : currentSection
                                                        )
                                                    }
                                                    className="mt-2 text-xs text-red-600"
                                                >
                                                    Remove signature
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <input
                                disabled={isPreview}
                                className="w-full bg-transparent text-center text-[13px] font-bold outline-none"
                                value={section.data.signatureLabel}
                                onChange={(event) =>
                                    updateSection(
                                        page.id,
                                        section.id,
                                        (currentSection) =>
                                            currentSection.type === 'closing'
                                                ? {
                                                      ...currentSection,
                                                      data: {
                                                          ...currentSection.data,
                                                          signatureLabel:
                                                              event.target
                                                                  .value,
                                                      },
                                                  }
                                                : currentSection
                                    )
                                }
                            />
                        </div>
                    </div>
                </div>
            )}

            {section.type === 'richText' && (
                <div className="font-serif group">
                    <div className="flex items-center justify-between mb-3">
                        {renderTitleEditor({
                            editorKey: `${section.id}-rich-title`,
                            value: section.title,
                            format: section.titleFormat,
                            wrapperClassName: 'relative flex-1',
                            className:
                                'w-full bg-transparent text-[14px] font-bold text-slate-800 outline-none border-b border-slate-300 pb-2',
                            onValueChange: (value) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'richText'
                                            ? {
                                                  ...currentSection,
                                                  title: value,
                                              }
                                            : currentSection
                                ),
                            onFormatChange: (format) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'richText'
                                            ? {
                                                  ...currentSection,
                                                  titleFormat: format,
                                              }
                                            : currentSection
                                ),
                        })}
                        {!isPreview && !section.content && (
                            <button
                                onClick={() => setEditingRichText(section.id)}
                                className="ml-3 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50 rounded border border-indigo-200"
                                type="button"
                            >
                                Add Text
                            </button>
                        )}
                        {!isPreview && section.content && (
                            <button
                                onClick={() => setEditingRichText(section.id)}
                                className="ml-3 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded border border-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                                type="button"
                            >
                                Edit
                            </button>
                        )}
                        {editingRichText === section.id && (
                            <button
                                onClick={() => setEditingRichText(null)}
                                className="ml-3 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200"
                                type="button"
                            >
                                Done
                            </button>
                        )}
                    </div>

                    {editingRichText === section.id && (
                        <ReactQuill
                            theme="snow"
                            value={section.content}
                            onChange={(content) =>
                                updateSection(
                                    page.id,
                                    section.id,
                                    (currentSection) =>
                                        currentSection.type === 'richText'
                                            ? { ...currentSection, content }
                                            : currentSection
                                )
                            }
                            className="bg-white rounded mb-2"
                            modules={RICH_TEXT_MODULES}
                            formats={RICH_TEXT_FORMATS}
                        />
                    )}

                    {editingRichText !== section.id && section.content && (
                        <div
                            className="prose prose-sm max-w-none text-[12px] font-semibold leading-relaxed"
                            dangerouslySetInnerHTML={{
                                __html: section.content,
                            }}
                        />
                    )}

                    {editingRichText !== section.id && !section.content && (
                        <p className="text-slate-500 text-sm italic">
                            Click "Add Text" to add content...
                        </p>
                    )}
                </div>
            )}

            {!isPreview &&
                pages.findIndex((p) => p.id === page.id) !==
                    pages.length - 1 && (
                    <div className="editor-control mt-3 flex flex-wrap gap-2 rounded border border-dashed border-slate-200 bg-slate-50 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="px-1 py-1 text-xs font-bold text-slate-500">
                            Add below:
                        </span>
                        {ADDABLE_SECTIONS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.type}
                                    onClick={() =>
                                        addSection(
                                            page.id,
                                            sectionIndex,
                                            item.type
                                        )
                                    }
                                    className="flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-bold text-slate-600 shadow-sm hover:text-indigo-700"
                                    type="button"
                                >
                                    <Icon size={13} /> {item.label}
                                </button>
                            );
                        })}
                    </div>
                )}
        </div>
    );
  };

  const resetToHeadersOnly = () => {
      if (!resetEnabled) return;

      const confirmed = window.confirm(
          'Reset document: this will remove all content except page headers and footer. Continue?'
      );
      if (!confirmed) return;

      setPages((currentPages) => {
          // collect any existing closing sections
          const existingClosings = currentPages.flatMap((p) =>
              p.sections.filter((s) => s.type === 'closing')
          );

          // keep only documentHeader sections on every page (clear header text on first page)
          const headerOnlyPages = currentPages.map((page, pageIndex) => ({
              ...page,
              sections: page.sections
                  .filter((s) => s.type === 'documentHeader')
                  .map((s) =>
                      s.type === 'documentHeader'
                          ? pageIndex === 0
                              ? {
                                    ...s,
                                    data: {
                                        ...s.data,
                                        invoiceName: '',
                                        date: '',
                                    },
                                }
                              : s
                          : s
                  ),
          }));

          // ensure exactly one closing exists and it is appended to the last page
          const closingToAppend =
              existingClosings.length > 0
                  ? existingClosings[existingClosings.length - 1]
                  : createSection('closing');
          const lastIndex = Math.max(0, headerOnlyPages.length - 1);
          headerOnlyPages[lastIndex] = {
              ...headerOnlyPages[lastIndex],
              sections: [
                  ...headerOnlyPages[lastIndex].sections,
                  closingToAppend,
              ],
          };

          return headerOnlyPages;
      });
      // After performing reset, switch the button to Off so next click restores defaults
      setResetEnabled(false);
  };

  const toggleResetEnabled = (value?: boolean) => {
      const next = typeof value === 'boolean' ? value : !resetEnabled;
      setResetEnabled(next);
      if (!next) {
          // when disabling reset, restore defaults
          setPages(THREE_PAGE_INITIAL_PAGES);
      }
  };

  return (
      <div className="min-h-screen bg-slate-100 p-4 font-sans text-slate-900 sm:p-8">
          <div className="sticky top-4 z-50 mx-auto mb-6 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
              <div>
                  <h1 className="text-base font-bold text-slate-900">
                      Estimate Generator
                  </h1>
                  <p className="text-xs text-slate-500">
                      Edit sections, add content between sections, preview, then
                      export.
                  </p>
              </div>
              <div className="flex flex-wrap gap-2">
                  <button
                      onClick={() => {
                          if (resetEnabled) {
                              // perform reset and switch to Off
                              resetToHeadersOnly();
                          } else {
                              // restore defaults and switch to On
                              setPages(THREE_PAGE_INITIAL_PAGES);
                              setResetEnabled(true);
                          }
                      }}
                      className={`flex items-center justify-center gap-2 rounded px-3 py-2 text-sm font-semibold w-auto ${resetEnabled ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100' : 'text-slate-600 bg-slate-100 hover:bg-slate-200'}`}
                      type="button"
                      title={
                          resetEnabled
                              ? 'Click to reset (enabled)'
                              : 'Click to restore defaults (reset disabled)'
                      }
                  >
                      <RefreshCw size={16} />
                      <span className="truncate">
                          {resetEnabled ? 'Reset: On' : 'Reset: Off'}
                      </span>
                  </button>
                  <button
                      onClick={() => setIsPreview((value) => !value)}
                      className="flex items-center gap-2 rounded bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-800"
                      type="button"
                  >
                      {isPreview ? <Edit3 size={18} /> : <Eye size={18} />}
                      {isPreview ? 'Editor' : 'Preview'}
                  </button>
                  <button
                      onClick={exportPDF}
                      className="flex items-center gap-2 rounded bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                      type="button"
                  >
                      <Download size={18} /> PDF
                  </button>
                  <button
                      onClick={exportWord}
                      className="flex items-center gap-2 rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900"
                      type="button"
                  >
                      <FileText size={18} /> Word
                  </button>
              </div>
          </div>

          <div className="mx-auto mb-6 flex max-w-6xl flex-wrap gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-500 shadow-sm">
              {pages.map((page, index) => (
                  <a
                      key={page.id}
                      href={`#${page.id}`}
                      className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                  >
                      Page {index + 1}: {page.title}
                  </a>
              ))}
          </div>

          <div ref={printRef} className="space-y-8">
              {pages.map((page, pageIndex) => (
                  <div
                      id={page.id}
                      key={page.id}
                      data-estimate-page="true"
                      className="relative mx-auto flex min-h-[297mm] w-full max-w-[210mm] flex-col bg-white px-[14mm] py-[11mm] text-slate-950 shadow-2xl group"
                  >
                      {pageIndex > 0 && (
                          <div className="mb-3 flex justify-end border-t-2 border-slate-700 pt-2">
                              <img
                                  src={firstHeader.logo}
                                  alt="VIGOE AI"
                                  className="h-10 max-w-44 object-contain"
                                  crossOrigin="anonymous"
                              />
                          </div>
                      )}

                      <div className="flex-1">
                          {/* Render sections. On the last page we'll render closings separately below. */}
                          {(() => {
                              const isLast = pageIndex === pages.length - 1;
                              if (isLast) {
                                  const nonClosing = page.sections.filter(
                                      (s) => s.type !== 'closing'
                                  );
                                  return nonClosing.map(
                                      (section, sectionIndex) =>
                                          renderSection(
                                              page,
                                              section,
                                              sectionIndex
                                          )
                                  );
                              }

                              return page.sections.map(
                                  (section, sectionIndex) =>
                                      renderSection(page, section, sectionIndex)
                              );
                          })()}

                          {!isPreview &&
                              page.sections.length === 0 &&
                              pageIndex !== 1 && (
                                  <div className="editor-control rounded border-2 border-dashed border-slate-200 p-5 text-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                                      <p className="mb-3 text-sm font-semibold text-slate-500">
                                          This page has no sections.
                                      </p>
                                      <button
                                          onClick={() =>
                                              addSection(
                                                  page.id,
                                                  -1,
                                                  'bulletList'
                                              )
                                          }
                                          className="rounded bg-indigo-700 px-3 py-2 text-sm font-bold text-white"
                                          type="button"
                                      >
                                          Add Section
                                      </button>
                                  </div>
                              )}

                          {/* On the last page, show a global Add controls before the closing section(s) */}
                          {(pageIndex === pages.length - 1 ||
                              pageIndex === 1) &&
                              !isPreview && (
                                  <div className="editor-control mt-3 flex flex-wrap gap-2 rounded border border-dashed border-slate-200 bg-slate-50 p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                                      <span className="px-1 py-1 text-xs font-bold text-slate-500">
                                          Add below:
                                      </span>
                                      {ADDABLE_SECTIONS.map((item) => {
                                          const Icon = item.icon;
                                          const closingIndex =
                                              page.sections.findIndex(
                                                  (s) => s.type === 'closing'
                                              );
                                          const afterIndex =
                                              closingIndex >= 0
                                                  ? closingIndex - 1
                                                  : page.sections.length - 1;
                                          return (
                                              <button
                                                  key={item.type}
                                                  onClick={() =>
                                                      addSection(
                                                          page.id,
                                                          afterIndex,
                                                          item.type
                                                      )
                                                  }
                                                  className="flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-bold text-slate-600 shadow-sm hover:text-indigo-700"
                                                  type="button"
                                              >
                                                  <Icon size={13} />{' '}
                                                  {item.label}
                                              </button>
                                          );
                                      })}
                                  </div>
                              )}
                      </div>

                      {/* If this is the last page, render any closing section(s) in a bottom-fixed area */}
                      {pageIndex === pages.length - 1 &&
                          page.sections.some((s) => s.type === 'closing') && (
                              <div className="mt-auto w-full px-0 pb-2">
                                  {page.sections
                                      .filter((s) => s.type === 'closing')
                                      .map((section, idx) => (
                                          <div
                                              key={section.id}
                                              className="mx-auto max-w-full px-[14mm]"
                                          >
                                              {renderSection(
                                                  page,
                                                  section,
                                                  idx
                                              )}
                                          </div>
                                      ))}
                              </div>
                          )}

                      <div className="mt-auto bg-[#1f426b] px-0 py-2 text-center font-serif text-[12px] font-bold leading-tight text-white -mx-[14mm] -mb-[11mm]">
                          <textarea
                              disabled={isPreview}
                              className="w-full resize-none bg-transparent text-center outline-none"
                              rows={1}
                              value={footer.address}
                              onChange={(event) =>
                                  setFooter((currentFooter) => ({
                                      ...currentFooter,
                                      address: event.target.value,
                                  }))
                              }
                          />
                          <textarea
                              disabled={isPreview}
                              className="w-full resize-none bg-transparent text-center outline-none"
                              rows={1}
                              value={footer.contact}
                              onChange={(event) =>
                                  setFooter((currentFooter) => ({
                                      ...currentFooter,
                                      contact: event.target.value,
                                  }))
                              }
                          />
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );
}
