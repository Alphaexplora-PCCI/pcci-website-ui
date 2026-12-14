import { Navigate, useParams } from 'react-router';
import { sectionBySlug, type SectionInfo } from '../viewModels/contentSchema';
import { useContentListViewModel } from '../viewModels/useContentListViewModel';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { Badge, Btn, Confirm, Content, EmptyState, Header, LinkBtn, Searchbar, Table, Td, TextAction, Tr, TableSkeleton } from './adminUi';

const HEAD = ['Title', { label: 'Details', className: 'hidden md:table-cell' }, 'Status', { label: 'Actions', srOnly: true }];

const List = ({ section }: { section: SectionInfo }) => {
  const vm = useContentListViewModel(section);
  return (
    <>
      <Header
        title={section.label}
        subtitle={section.description}
        back={{ to: '/admin/content', label: 'Manage content' }}
        actions={
          <>
            <LinkBtn to={section.publicPath} variant="tertiary">
              View on website
            </LinkBtn>
            <Btn size="L" onClick={vm.startNew}>
              {`New ${section.noun}`}
            </Btn>
          </>
        }
      />
      <Content className="space-y-4">
        <Searchbar value={vm.query} onChange={vm.setQuery} placeholder={`Search ${section.label.toLowerCase()}…`} />
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} label="Loading items" />
        ) : vm.visible.length === 0 ? (
          <EmptyState
            title={vm.query ? `Nothing matches “${vm.query}”.` : `No ${section.label.toLowerCase()} yet. Your first one takes about a minute.`}
            action={!vm.query ? <Btn onClick={vm.startNew}>{`New ${section.noun}`}</Btn> : undefined}
          />
        ) : (
          <>
            <Table head={HEAD}>
              {vm.visible.map((r) => (
                <Tr key={r.key} onClick={() => vm.open(r.key)}>
                  <Td className="w-full max-w-0">
                    <span className="block truncate font-medium text-adm-strong">{r.title}</span>
                    <span className="block truncate text-[13px] text-adm-muted md:hidden">{r.meta}</span>
                  </Td>
                  <Td className="hidden whitespace-nowrap text-adm-muted md:table-cell">{r.meta}</Td>
                  <Td>{r.isSample ? <Badge tone="neutral">Sample text</Badge> : <Badge tone="success">Published</Badge>}</Td>
                  <Td stop className="text-right">
                    <div className="flex justify-end gap-4">
                      <TextAction label={`Edit ${r.title}`} onClick={() => vm.open(r.key)}>
                        Edit
                      </TextAction>
                      <TextAction label={`Delete ${r.title}`} tone="danger" onClick={() => vm.setToDelete(r)}>
                        Delete
                      </TextAction>
                    </div>
                  </Td>
                </Tr>
              ))}
            </Table>
            <LoadMoreSentinel list={vm.more} tone="admin" />
            <p className="text-[13px] text-adm-muted">{vm.total === 1 ? `1 ${section.noun}` : `${vm.total} ${section.label.toLowerCase()}`}</p>
          </>
        )}
      </Content>
      <Confirm
        open={!!vm.toDelete}
        onClose={() => vm.setToDelete(null)}
        title={`Delete this ${section.noun}?`}
        confirmLabel="Delete"
        busy={vm.busy === 'delete'}
        onConfirm={() => void vm.remove()}
      >
        <strong>{vm.toDelete?.title}</strong> will be removed from the website right away. This can’t be undone.
      </Confirm>
    </>
  );
};

/** One content section's list (News, Resources, Gallery, Officers, Affiliates). */
export const AdminContentList = () => {
  const { section: slug } = useParams();
  const section = sectionBySlug(slug);
  if (!section) return <Navigate to="/admin/content" replace />;
  return <List key={section.id} section={section} />;
};
