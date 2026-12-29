module.exports=[22313,a=>{"use strict";var b=a.i(7997),c=a.i(76672),d=a.i(87924),e=a.i(62039),f=a.i(8055),g=a.i(76901),h=a.i(30258),i=a.i(81203);function j({stepNumber:a,title:c,description:d,details:e,boxTitle:f,boxList:h}){return(0,b.jsxs)("li",{className:i.default.approachStepDetailsEntry,children:[(0,b.jsx)("div",{"aria-hidden":"true",className:i.default.approachStepDetailsEntryNumber,children:a}),(0,b.jsxs)("div",{children:[(0,b.jsxs)("h3",{className:i.default.approachStepDetailsEntryTitle,children:[!!a&&(0,b.jsx)("span",{className:i.default.approachStepDetailsEntryTitleStep,children:`Step ${a}: `}),c]}),(0,b.jsx)("p",{className:i.default.approachStepDetailsEntryDescription,children:d}),(0,b.jsx)("div",{className:i.default.approachStepDetailsEntryText,children:(0,g.f)(e)})]}),(0,b.jsxs)("div",{className:i.default.approachStepDetailsEntryBox,children:[(0,b.jsx)("p",{className:i.default.approachStepDetailsEntryBoxTitle,children:f}),(0,g.f)(h)]})]})}function k({approachPageData:a}){let i=a.page?.pageFields,l=(a.approachSteps?.nodes||[]).filter(a=>a.approachStepFields?.approachStepStatus===f.G.published).sort((a,b)=>(a.approachStepFields?.stepNumber||0)-(b.approachStepFields?.stepNumber||0)).map(a=>(0,b.jsx)(j,{boxList:a.approachStepFields?.boxList||"",boxTitle:a.approachStepFields?.boxTitle||"",description:a.approachStepFields?.description||"",details:a.approachStepFields?.details||"",stepNumber:String(a.approachStepFields?.stepNumber??""),title:a.title||""},a.id)),m=l.length?(0,b.jsx)("ol",{className:h.default.approachSteps,children:l}):(0,b.jsx)("p",{children:"Our approach is coming soon."});return(0,b.jsxs)("main",{children:[(0,b.jsx)(d.f,{chessPiece:f.p.pawn,eyebrow:i?.heroEyebrow||"",lead:i?.heroLead,title:i?.heroTitle||a.page?.title||""}),(0,b.jsx)("section",{className:`${e.default.pageSection} ${h.default.approachSection}`,children:(0,b.jsxs)("div",{className:e.default.pageWideWrapper,children:[(0,b.jsx)("div",{className:h.default.approachIntroduction,children:(0,g.f)(a.page?.content)}),m]})}),(0,b.jsx)(c.f,{})]})}var l=a.i(4927);let m=l.f`
    query getApproachPageContent($id: ID!) {
        page(id: $id) {
            id
            title
            content(format: RENDERED)
            pageFields {
                heroEyebrow
                heroTitle
                heroLead
            }
        }
        approachSteps {
            nodes {
                id
                title
                approachStepFields {
                    stepNumber
                    description
                    details
                    boxTitle
                    boxList
                    approachStepStatus
                }
            }
        }
    }
`;var n=a.i(34152);a.i(70396);var o=a.i(73727);async function p(){let a=await (0,n.f)(m,{id:f.i});return a.page?.title||(0,o.notFound)(),(0,b.jsx)(k,{approachPageData:a})}a.s(["default",0,p],22313)},69536,function(a){a.n(a.i(22313))},30258,a=>{a.v({approachIntroduction:"_8MGuUa_approachIntroduction",approachSection:"_8MGuUa_approachSection",approachSteps:"_8MGuUa_approachSteps"})},81203,a=>{a.v({approachStepDetailsEntry:"fiRKJq_approachStepDetailsEntry",approachStepDetailsEntryBox:"fiRKJq_approachStepDetailsEntryBox",approachStepDetailsEntryBoxTitle:"fiRKJq_approachStepDetailsEntryBoxTitle",approachStepDetailsEntryDescription:"fiRKJq_approachStepDetailsEntryDescription",approachStepDetailsEntryNumber:"fiRKJq_approachStepDetailsEntryNumber",approachStepDetailsEntryText:"fiRKJq_approachStepDetailsEntryText",approachStepDetailsEntryTitle:"fiRKJq_approachStepDetailsEntryTitle",approachStepDetailsEntryTitleStep:"fiRKJq_approachStepDetailsEntryTitleStep"})}];

//# sourceMappingURL=app_1a84rbh3s_6pd._.js.map