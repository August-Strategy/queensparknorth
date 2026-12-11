import type {StructureBuilder, StructureResolver} from 'sanity/structure'
import {CaseIcon} from '@sanity/icons/Case'
import {CogIcon} from '@sanity/icons/Cog'
import {DocumentIcon} from '@sanity/icons/Document'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {InboxIcon} from '@sanity/icons/Inbox'
import {ThListIcon} from '@sanity/icons/ThList'
import {UsersIcon} from '@sanity/icons/Users'
import {features} from './project'

type Ordering = {field: string; direction: 'asc' | 'desc'}[]

/**
 * A document type's list. With French on (august.config.json → features.french),
 * it splits into English and Français; translations are made from a document's
 * Translations menu, which links the two (document internationalization plugin).
 */
function typeList(S: StructureBuilder, type: string, title: string, ordering: Ordering) {
  const all = S.documentTypeList(type).title(title).defaultOrdering(ordering)
  if (!features.french) return all
  return S.list()
    .title(title)
    .items([
      S.listItem()
        .title('English')
        .id(`${type}-en`)
        .child(
          S.documentList()
            .title(`${title} · English`)
            .schemaType(type)
            .filter('_type == $type && coalesce(language, "en") == "en"')
            .params({type})
            .defaultOrdering(ordering),
        ),
      S.listItem()
        .title('Français')
        .id(`${type}-fr`)
        .child(
          S.documentList()
            .title(`${title} · Français`)
            .schemaType(type)
            .filter('_type == $type && language == "fr"')
            .params({type})
            .defaultOrdering(ordering),
        ),
      S.divider(),
      S.listItem().title('All').id(`${type}-all`).child(all),
    ])
}

const settingsDocument = (S: StructureBuilder, id: string, title: string) =>
  S.document().schemaType('settings').documentId(id).title(title)

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .id('settings')
        .icon(CogIcon)
        .child(
          features.french
            ? S.list()
                .title('Site settings')
                .items([
                  S.listItem().title('English (and site style)').id('settings-en').child(settingsDocument(S, 'settings', 'Site settings')),
                  S.listItem().title('Français').id('settings-fr').child(settingsDocument(S, 'settings-fr', 'Site settings · Français')),
                ])
            : settingsDocument(S, 'settings', 'Site settings'),
        ),
      S.divider(),
      S.listItem().title('Pages').id('pages').icon(DocumentIcon).child(typeList(S, 'page', 'Pages', [{field: 'title', direction: 'asc'}])),
      S.listItem()
        .title('Work')
        .id('work')
        .icon(CaseIcon)
        .child(
          typeList(S, 'caseStudy', 'Case studies', [
            {field: 'order', direction: 'asc'},
            {field: 'year', direction: 'desc'},
          ]),
        ),
      S.listItem()
        .title('Team')
        .id('team')
        .icon(UsersIcon)
        .child(S.documentTypeList('teamMember').title('Team').defaultOrdering([{field: 'order', direction: 'asc'}])),
      S.listItem()
        .title('Services')
        .id('services')
        .icon(ThListIcon)
        .child(typeList(S, 'service', 'Services', [{field: 'order', direction: 'asc'}])),
      ...(features.blog
        ? [
            S.listItem()
              .title('Blog')
              .id('blog')
              .icon(DocumentTextIcon)
              .child(typeList(S, 'post', 'Blog posts', [{field: 'publishedAt', direction: 'desc'}])),
          ]
        : []),
      S.divider(),
      S.listItem()
        .title('Submissions')
        .id('submissions')
        .icon(InboxIcon)
        .child(
          S.list()
            .title('Submissions')
            .items([
              S.listItem()
                .title('New')
                .id('submissions-new')
                .child(
                  S.documentList()
                    .title('New submissions')
                    .filter('_type == "formSubmission" && status == "new"')
                    .defaultOrdering([{field: 'submittedAt', direction: 'desc'}]),
                ),
              S.listItem()
                .title('All')
                .id('submissions-all')
                .child(
                  S.documentTypeList('formSubmission')
                    .title('All submissions')
                    .defaultOrdering([{field: 'submittedAt', direction: 'desc'}]),
                ),
            ]),
        ),
    ])
