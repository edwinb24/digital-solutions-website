module.exports=[24965,a=>{a.v({servicesJumpLink:"-kx0WG_servicesJumpLink",servicesList:"-kx0WG_servicesList"})},63376,a=>{a.v({serviceDetailsEntry:"_1vt2jW_serviceDetailsEntry",serviceDetailsEntryDescription:"_1vt2jW_serviceDetailsEntryDescription",serviceDetailsEntryIcon:"_1vt2jW_serviceDetailsEntryIcon",serviceDetailsEntryLink:"_1vt2jW_serviceDetailsEntryLink",serviceDetailsEntryNumberLabel:"_1vt2jW_serviceDetailsEntryNumberLabel",serviceDetailsEntryText:"_1vt2jW_serviceDetailsEntryText",serviceDetailsEntryTitle:"_1vt2jW_serviceDetailsEntryTitle"})},29031,a=>{"use strict";var b=a.i(7997),c=a.i(34152),d=a.i(4927);let e=d.f`
    query getServicesPageContent($id: ID!) {
        page(id: $id) {
            id
            title
            pageFields {
                heroEyebrow
                heroTitle
                heroLead
            }
        }
        services {
            nodes {
                id
                slug
                title
                serviceFields {
                    numberLabel
                    description
                    details
                    chessPiece
                    serviceStatus
                }
            }
        }
    }
`;var f=a.i(76672),g=a.i(87924),h=a.i(62039),i=a.i(8055),j=a.i(95936),k=a.i(76901),l=a.i(63376);function m({slug:a,numberLabel:c,title:d,description:e,details:f,chessPiece:g}){let n=a===i.B?(0,b.jsx)("p",{className:l.default.serviceDetailsEntryLink,children:(0,b.jsxs)(j.default,{className:h.default.textLink,href:i.K.link,children:[i.K.title," ",(0,b.jsx)("span",{"aria-hidden":"true",children:"→"})]})}):null;return(0,b.jsxs)("article",{className:l.default.serviceDetailsEntry,id:a,children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:l.default.serviceDetailsEntryNumberLabel,children:c}),g&&(0,b.jsx)("span",{className:l.default.serviceDetailsEntryIcon,children:i.P.get(g)})]}),(0,b.jsxs)("div",{children:[(0,b.jsx)("h2",{className:l.default.serviceDetailsEntryTitle,children:d}),(0,b.jsx)("p",{className:l.default.serviceDetailsEntryDescription,children:e}),(0,b.jsx)("div",{className:l.default.serviceDetailsEntryText,children:(0,k.f)(f)}),n]})]})}var n=a.i(24965);function o({servicesPageData:a}){let c=a.page?.pageFields,d=(a.services?.nodes||[]).filter(a=>a.serviceFields?.serviceStatus===i.X.published),e=d.map(a=>(0,b.jsx)(j.default,{className:n.default.servicesJumpLink,href:`#${a.slug||""}`,children:a.title},a.id)),k=d.map(a=>(0,b.jsx)(m,{chessPiece:a.serviceFields?.chessPiece?.[0]||null,description:a.serviceFields?.description||"",details:a.serviceFields?.details||"",numberLabel:a.serviceFields?.numberLabel||"",slug:a.slug||"",title:a.title||""},a.id));return(0,b.jsxs)("main",{children:[(0,b.jsx)(g.f,{chessPiece:i.p.rook,eyebrow:c?.heroEyebrow||"",lead:c?.heroLead,title:c?.heroTitle||a.page?.title||"",children:e.length>0&&e}),(0,b.jsx)("section",{className:h.default.pageSection,children:(0,b.jsx)("div",{className:`${h.default.pageWideWrapper} ${n.default.servicesList}`,children:k.length>0?k:(0,b.jsx)("p",{children:"Our services are coming soon."})})}),(0,b.jsx)(f.f,{})]})}a.i(70396);var p=a.i(73727);async function q(){let a=await (0,c.f)(e,{id:i.J});return a.page?.title||(0,p.notFound)(),(0,b.jsx)(o,{servicesPageData:a})}a.s(["default",0,q],29031)},17462,function(a){a.n(a.i(29031))}];

//# sourceMappingURL=app_0yi1x7ym4txb9._.js.map