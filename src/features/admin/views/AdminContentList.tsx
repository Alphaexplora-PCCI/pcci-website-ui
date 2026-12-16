import { useRef, type ReactNode } from 'react';
import { Navigate, useParams } from 'react-router';
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  Gift,
  Globe,
  Handshake,
  Images,
  Layers,
  Link2,
  Lock,
  Mail,
  Newspaper,
  PenLine,
  Pencil,
  Phone,
  Plus,
  Tag,
  Trash2,
  TriangleAlert,
  UserRound,
  Users,
} from 'lucide-react';
import { CATEGORY_LABEL, sectionBySlug, type CardIcon, type ContentCard, type SectionInfo } from '../viewModels/contentSchema';
import { CONTENT_SORTS, CONTENT_STATUSES, useContentListViewModel, type ContentRow } from '../viewModels/useContentListViewModel';
import { Btn, Confirm, Content, Header, LinkBtn } from './adminUi';
import { DropdownButton, SearchField, type MenuItem } from './dataTable';
import { CardGrid, CardImage, CardPager, CardPlaceholder, GridCard, GridEmpty, GridSkeleton, Meta, Pill, StatCard, StatRow, ToolbarCard } from './cardGrid';
import { PILL } from './pillColors';

const ICON: Record<CardIcon, ReactNode> = {
  date: <CalendarDays />,
  author: <PenLine />,
  file: <FileText />,
  lock: <Lock />,
  globe: <Globe />,
  photos: <Images />,
  briefcase: <BriefcaseBusiness />,
  building: <Building2 />,
  link: <Link2 />,
  mail: <Mail />,
  phone: <Phone />,
  gift: <Gift />,
  group: <Users />,
};

const PLACEHOLDER: Record<ContentCard['placeholder'], ReactNode> = {
  news: <Newspaper strokeWidth={1.5} aria-hidden />,
  file: <FileText strokeWidth={1.5} aria-hidden />,
  photos: <Images strokeWidth={1.5} aria-hidden />,
  person: <UserRound strokeWidth={1.5} aria-hidden />,
  partner: <Handshake strokeWidth={1.5} aria-hidden />,
};

/** The picture area: the photo, or an icon (with the file type or short name under it). */
const Media = ({ card }: { card: ContentCard }) =>
  card.image ? (
    <CardImage src={card.image} top={card.portrait} />
  ) : (
    <CardPlaceholder>
      <span className="flex flex-col items-center gap-1.5">
        {PLACEHOLDER[card.placeholder]}
        {card.mark && <span className="adm-head max-w-[180px] truncate text-[13px] tracking-wide text-adm-muted uppercase">{card.mark}</span>}
      </span>
    </CardPlaceholder>
  );

const List = ({ section }: { section: SectionInfo }) => {
  const vm = useContentListViewModel(section);
  const top = useRef<HTMLDivElement>(null);
  const goToPage = (p: number) => {
    vm.setPage(p);
    if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const noun = section.noun;
  const plural = section.label.toLowerCase();
  const catLabel = CATEGORY_LABEL[section.id];
  const loaded = vm.totals.loaded;

  const menu = (r: ContentRow): MenuItem[] => [
    { label: `Edit ${noun}`, icon: <Pencil />, onClick: () => vm.open(r.key), hint: 'Change the text, pictures or files.' },
    ...(r.publicPath ? [{ label: 'View on website', icon: <ExternalLink />, to: r.publicPath, external: true }] : []),
    { label: 'Delete', icon: <Trash2 />, tone: 'danger' as const, onClick: () => vm.setToDelete(r), hint: 'Removed from the website right away.' },
  ];

  return (
    <>
      <Header title={section.label} subtitle={section.description} back={{ to: '/admin/content', label: 'Manage content' }} />
      <Content className="space-y-4">
        <div ref={top} className="scroll-mt-20" />

        <StatRow>
          <StatCard icon={<Layers />} label={`All ${plural}`} value={vm.totals.total} loading={!loaded} />
          <StatCard icon={<CheckCircle2 />} label="Published" value={vm.totals.published} loading={!loaded} hint="Real content visitors see." />
          <StatCard icon={<TriangleAlert />} label="Sample text to replace" value={vm.totals.sample} loading={!loaded} accent={vm.totals.sample > 0} hint="Placeholders from the website’s launch, still to be replaced with real content." />
        </StatRow>

        <ToolbarCard>
          <SearchField className="min-w-[220px] flex-1 basis-[280px]" value={vm.query} onChange={vm.setQuery} placeholder={`Search ${plural}…`} />
          {vm.facets.categories.length > 0 || vm.category ? (
            <DropdownButton
              label=""
              title={catLabel}
              icon={<Tag />}
              value={vm.category || `All ${catLabel === 'Category' ? 'categories' : catLabel === 'Type' ? 'types' : 'groups'}`}
              items={[
                { label: `All (${vm.facets.categories.reduce((n, c) => n + c.count, 0)})`, checked: !vm.category, onClick: () => vm.setCategory('') },
                ...vm.facets.categories.map((c) => ({ label: `${c.value} (${c.count})`, checked: vm.category === c.value, onClick: () => vm.setCategory(c.value) })),
              ]}
            />
          ) : null}
          <DropdownButton
            label=""
            title="Status"
            value={CONTENT_STATUSES.find((s) => s.id === vm.status)?.label}
            items={CONTENT_STATUSES.map((s) => ({
              label: `${s.label}${vm.facets.loaded ? ` (${s.id === 'all' ? vm.facets.total : vm.facets[s.id]})` : ''}`,
              hint: s.hint,
              checked: vm.status === s.id,
              onClick: () => vm.setStatus(s.id),
            }))}
          />
          <DropdownButton label="" title="Sort by" value={CONTENT_SORTS.find((s) => s.id === vm.sort)?.label} items={CONTENT_SORTS.map((s) => ({ label: s.label, hint: s.hint, checked: vm.sort === s.id, onClick: () => vm.setSort(s.id) }))} />
          <LinkBtn to={section.publicPath} variant="tertiary" className="rounded-lg!" startIcon={<ExternalLink className="h-4 w-4" />}>
            View on website
          </LinkBtn>
          <Btn className="rounded-lg!" startIcon={<Plus className="h-4 w-4" />} onClick={vm.startNew}>
            {`New ${noun}`}
          </Btn>
        </ToolbarCard>

        {vm.isLoading ? (
          <GridSkeleton label={`Loading ${plural}`} />
        ) : vm.visible.length === 0 && !vm.pageLoading ? (
          <GridEmpty
            icon={<FolderOpen />}
            title={vm.filtered ? `No ${plural} match these filters.` : `No ${plural} yet. Your first one takes about a minute.`}
            action={
              vm.filtered ? (
                <Btn variant="tertiary" className="rounded-lg!" onClick={vm.clearFilters}>
                  Clear filters
                </Btn>
              ) : (
                <Btn className="rounded-lg!" startIcon={<Plus className="h-4 w-4" />} onClick={vm.startNew}>
                  {`New ${noun}`}
                </Btn>
              )
            }
          />
        ) : (
          <CardGrid busy={vm.pageLoading}>
            {vm.visible.map((r) => (
              <GridCard
                key={r.key}
                to={vm.editPath(r.key)}
                title={r.title}
                menu={menu(r)}
                menuLabel={`More actions for ${r.title}`}
                mediaHeight={r.portrait ? 'h-[176px]' : 'h-[124px]'}
                media={<Media card={r} />}
                pills={
                  <>
                    {r.isSample ? <Pill className={PILL.amber}>Sample text</Pill> : <Pill className={PILL.green}>Published</Pill>}
                    {r.category && <Pill className={PILL.plain}>{r.category}</Pill>}
                  </>
                }
                meta={r.meta.map((m, i) => (
                  <Meta key={i} icon={ICON[m.icon]} tone={m.tone === 'member' ? 'text-adm-primary-text' : m.tone === 'warn' ? 'text-adm-warning-text' : ''}>
                    {m.text}
                  </Meta>
                ))}
                blurb={r.blurb}
                footer={
                  <>
                    <span className="truncate">{r.updated ? `Edited ${r.updated}` : ''}</span>
                    <span className="shrink-0">{r.aside ?? <span className="font-medium text-adm-strong">Edit →</span>}</span>
                  </>
                }
              />
            ))}
          </CardGrid>
        )}

        {!vm.isLoading && vm.total > 0 && <CardPager page={vm.page} pageCount={vm.pageCount} total={vm.total} noun={[noun, plural]} onChange={goToPage} busy={vm.pageLoading} />}
      </Content>
      <Confirm open={!!vm.toDelete} onClose={() => vm.setToDelete(null)} title={`Delete this ${noun}?`} confirmLabel="Delete" busy={vm.busy === 'delete'} onConfirm={() => void vm.remove()}>
        <strong>{vm.toDelete?.title}</strong> will be removed from the website right away. This can’t be undone.
      </Confirm>
    </>
  );
};

/** One content section (News, Resources, Gallery, Officers, Affiliates) as cards. */
export const AdminContentList = () => {
  const { section: slug } = useParams();
  const section = sectionBySlug(slug);
  if (!section) return <Navigate to="/admin/content" replace />;
  return <List key={section.id} section={section} />;
};
