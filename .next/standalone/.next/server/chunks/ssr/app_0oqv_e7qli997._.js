module.exports=[17942,a=>{a.v({insightEmpty:"sMDmUq_insightEmpty",insightEmptyIcon:"sMDmUq_insightEmptyIcon",insightEmptyText:"sMDmUq_insightEmptyText",insightEmptyTitle:"sMDmUq_insightEmptyTitle",insightList:"sMDmUq_insightList"})},49386,a=>{a.v({insightEntry:"enRF5a_insightEntry",insightEntryDate:"enRF5a_insightEntryDate",insightEntryExcerpt:"enRF5a_insightEntryExcerpt",insightEntryLink:"enRF5a_insightEntryLink",insightEntryReadLink:"enRF5a_insightEntryReadLink",insightEntryTitle:"enRF5a_insightEntryTitle"})},20532,a=>{"use strict";var b=a.i(7997),c=a.i(4927);let d=c.f`
    query getInsightArticles($id: ID!) {
        page(id: $id) {
            id
            title
            pageFields {
                heroEyebrow
                heroTitle
                heroLead
            }
        }
        posts(first: 10) {
            nodes {
                id
                title
                excerpt(format: RENDERED)
                date
                link
            }
        }
    }
`;var e=a.i(76672),f=a.i(87924),g=a.i(62039),h=a.i(8055),i=a.i(35418),j=a.i(72824),k=a.i(19530),l=a.i(95936),m=a.i(76901),n=a.i(49386);function o({title:a,excerpt:c,date:d,link:e}){return(0,b.jsxs)("li",{className:n.default.insightEntry,children:[(0,b.jsx)("p",{className:n.default.insightEntryDate,children:d}),(0,b.jsxs)("div",{children:[(0,b.jsx)("h3",{className:n.default.insightEntryTitle,children:(0,b.jsx)(l.default,{className:n.default.insightEntryLink,href:e,children:a})}),(0,b.jsx)("div",{className:n.default.insightEntryExcerpt,children:(0,m.f)(c)})]}),(0,b.jsx)(l.default,{"aria-hidden":"true",className:`${n.default.insightEntryLink} ${n.default.insightEntryReadLink}`,href:e,tabIndex:-1,children:"Read →"})]})}var p=a.i(17942);function q({insightPageData:a}){let c=a.page?.pageFields,d=(a.posts?.nodes||[]).map(a=>(0,b.jsx)(o,{date:(0,i.f)(a.date||""),excerpt:a.excerpt||"",link:(0,k.f)(a.link,"/insight"),title:a.title||""},a.id)),m=d.length>0?(0,b.jsx)("ul",{className:p.default.insightList,children:d}):(0,b.jsxs)("div",{className:p.default.insightEmpty,children:[(0,b.jsx)(j.f,{className:p.default.insightEmptyIcon}),(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:p.default.insightEmptyTitle,children:"No articles yet."}),(0,b.jsxs)("p",{className:p.default.insightEmptyText,children:["We are writing our first notes. Until then,"," ",(0,b.jsx)(l.default,{className:g.default.textLink,href:h.S.link,children:"start a conversation"})," ","and ask us directly."]})]})]});return(0,b.jsxs)("main",{children:[(0,b.jsx)(f.f,{chessPiece:h.p.bishop,eyebrow:c?.heroEyebrow||"",lead:c?.heroLead,title:c?.heroTitle||a.page?.title||""}),(0,b.jsx)("section",{className:g.default.pageSection,children:(0,b.jsxs)("div",{className:g.default.pageWideWrapper,children:[(0,b.jsx)("h2",{className:g.default.sectionTitle,children:"Latest articles"}),m]})}),(0,b.jsx)(e.f,{})]})}var r=a.i(34152);a.i(70396);var s=a.i(73727);async function t(){let a=await (0,r.f)(d,{id:h.a});return a.page?.title||(0,s.notFound)(),(0,b.jsx)(q,{insightPageData:a})}a.s(["default",0,t],20532)},13943,function(a){a.n(a.i(20532))}];

//# sourceMappingURL=app_0oqv_e7qli997._.js.map