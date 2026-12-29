module.exports=[42433,a=>{a.v({homeContent:"dsw1Bq_homeContent"})},64043,a=>{a.v({approachSection:"AqUtOG_approachSection",approachSectionLink:"AqUtOG_approachSectionLink",approachSectionSteps:"AqUtOG_approachSectionSteps",approachSectionTitle:"AqUtOG_approachSectionTitle"})},479,a=>{a.v({approachStepEntry:"CI9aga_approachStepEntry",approachStepEntryDescription:"CI9aga_approachStepEntryDescription",approachStepEntryTitle:"CI9aga_approachStepEntryTitle"})},75943,a=>{a.v({homeBanner:"eEw2Cq_homeBanner",homeBannerBackdrop:"eEw2Cq_homeBannerBackdrop",homeBannerContent:"eEw2Cq_homeBannerContent",homeBannerEyebrow:"eEw2Cq_homeBannerEyebrow",homeBannerHeadline:"eEw2Cq_homeBannerHeadline",homeBannerParagraph:"eEw2Cq_homeBannerParagraph"})},10165,a=>{a.v({chessBoard:"hi45Pa_chessBoard",chessBoardDarkSquare:"hi45Pa_chessBoardDarkSquare",chessBoardHighlightedSquare:"hi45Pa_chessBoardHighlightedSquare",chessBoardLightSquare:"hi45Pa_chessBoardLightSquare",chessBoardMutedPiece:"hi45Pa_chessBoardMutedPiece",chessBoardPiece:"hi45Pa_chessBoardPiece",chessBoardSquare:"hi45Pa_chessBoardSquare"})},84102,a=>{a.v({servicesSection:"b-yhtW_servicesSection",servicesSectionList:"b-yhtW_servicesSectionList",servicesSectionTitle:"b-yhtW_servicesSectionTitle"})},61480,a=>{a.v({serviceEntry:"jwAHXW_serviceEntry",serviceEntryDescription:"jwAHXW_serviceEntryDescription",serviceEntryIcon:"jwAHXW_serviceEntryIcon",serviceEntryLink:"jwAHXW_serviceEntryLink",serviceEntryNumberLabel:"jwAHXW_serviceEntryNumberLabel",serviceEntryTitle:"jwAHXW_serviceEntryTitle"})},50708,a=>{"use strict";var b=a.i(7997),c=a.i(4927);let d=c.f`
    query getHomePageContent($id: ID!) {
        page(id: $id) {
            id
            homePageFields {
                eyebrow
                headline
                paragraph
                servicesSectionTitle
                approachSectionTitle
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
                    chessPiece
                    serviceStatus
                }
            }
        }
        approachSteps {
            nodes {
                id
                title
                approachStepFields {
                    stepNumber
                    description
                    approachStepStatus
                }
            }
        }
    }
`;var e=a.i(8055),f=a.i(62039),g=a.i(95936),h=a.i(479);function i({stepNumber:a,title:c,description:d}){return(0,b.jsxs)("li",{className:h.default.approachStepEntry,children:[(0,b.jsx)("h3",{className:h.default.approachStepEntryTitle,children:`${a}. ${c}`}),(0,b.jsx)("p",{className:h.default.approachStepEntryDescription,children:d})]})}var j=a.i(64043);function k({approachSectionTitle:a,approachSteps:c}){let d=c.map(a=>(0,b.jsx)(i,{...a},a.id)),h=d.length?(0,b.jsx)("ol",{className:j.default.approachSectionSteps,children:d}):(0,b.jsx)("p",{children:"Our approach is coming soon."});return(0,b.jsx)("section",{className:j.default.approachSection,children:(0,b.jsxs)("div",{className:f.default.pageWideWrapper,children:[(0,b.jsx)("h2",{className:j.default.approachSectionTitle,children:a}),h,(0,b.jsxs)(g.default,{className:j.default.approachSectionLink,href:e.N.link,children:[e.N.title," ",(0,b.jsx)("span",{"aria-hidden":"true",children:"→"})]})]})})}var l=a.i(10165);function m(){let a,c=(a=e.z,e.I.flatMap(b=>e.x.map((c,d)=>{let e=`${c}${b}`;return{name:e,dark:(d+b)%2==1,boardPiece:a.find(a=>a.square===e)||null}}))).map(({name:a,dark:c,boardPiece:d})=>{let f=c?l.default.chessBoardDarkSquare:l.default.chessBoardLightSquare,g=d?.highlighted?l.default.chessBoardHighlightedSquare:"",h=d?.pieceColor===e.F.muted?l.default.chessBoardMutedPiece:"",i=d?(0,b.jsx)("span",{className:`${l.default.chessBoardPiece} ${h}`,children:e.P.get(d.chessPiece)}):null;return(0,b.jsx)("div",{className:`${l.default.chessBoardSquare} ${f} ${g}`,children:i},a)});return(0,b.jsx)("div",{"aria-hidden":"true",className:l.default.chessBoard,children:c})}var n=a.i(75943);function o({homeBanner:a}){return(0,b.jsxs)("section",{className:n.default.homeBanner,children:[(0,b.jsx)(m,{}),(0,b.jsx)("div",{className:n.default.homeBannerBackdrop}),(0,b.jsxs)("div",{className:n.default.homeBannerContent,children:[(0,b.jsx)("p",{className:n.default.homeBannerEyebrow,children:a.eyebrow}),(0,b.jsx)("h1",{className:n.default.homeBannerHeadline,children:a.headline}),(0,b.jsx)("p",{className:n.default.homeBannerParagraph,children:a.paragraph}),(0,b.jsx)(g.default,{className:f.default.primaryButton,href:e.E.link,children:e.E.title})]})]})}var p=a.i(42433),q=a.i(61480);function r({slug:a,numberLabel:c,title:d,description:f,chessPiece:h}){let i=h?(0,b.jsx)("span",{className:q.default.serviceEntryIcon,children:e.P.get(h)}):null;return(0,b.jsx)("li",{className:q.default.serviceEntry,children:(0,b.jsxs)(g.default,{className:q.default.serviceEntryLink,href:`${e.D.link}#${a}`,children:[(0,b.jsx)("p",{className:q.default.serviceEntryNumberLabel,children:c}),(0,b.jsx)("h3",{className:q.default.serviceEntryTitle,children:d}),(0,b.jsx)("p",{className:q.default.serviceEntryDescription,children:f}),i]})})}var s=a.i(84102);function t({servicesSectionTitle:a,serviceEntries:c}){let d=c.map(a=>(0,b.jsx)(r,{...a},a.id)),e=d.length?(0,b.jsx)("ul",{className:s.default.servicesSectionList,children:d}):(0,b.jsx)("p",{children:"Our services are coming soon."});return(0,b.jsxs)("section",{className:`${f.default.pageWideWrapper} ${s.default.servicesSection}`,children:[(0,b.jsx)("h2",{className:s.default.servicesSectionTitle,children:a}),e]})}function u({homePageData:a}){let c=a.page?.homePageFields,d={eyebrow:c?.eyebrow||"",headline:c?.headline||"",paragraph:c?.paragraph||""},f=(a.services?.nodes||[]).filter(a=>a.serviceFields?.serviceStatus===e.X.published).map(a=>({id:a.id,slug:a.slug||"",title:a.title||"",numberLabel:a.serviceFields?.numberLabel||"",description:a.serviceFields?.description||"",chessPiece:a.serviceFields?.chessPiece?.[0]||null})),g=(a.approachSteps?.nodes||[]).filter(a=>a.approachStepFields?.approachStepStatus===e.G.published).sort((a,b)=>(a.approachStepFields?.stepNumber||0)-(b.approachStepFields?.stepNumber||0)).map(a=>({id:a.id,stepNumber:String(a.approachStepFields?.stepNumber??""),title:a.title||"",description:a.approachStepFields?.description||""}));return(0,b.jsxs)("main",{className:p.default.homeContent,children:[(0,b.jsx)(o,{homeBanner:d}),(0,b.jsx)(t,{serviceEntries:f,servicesSectionTitle:c?.servicesSectionTitle||""}),(0,b.jsx)(k,{approachSectionTitle:c?.approachSectionTitle||"",approachSteps:g})]})}var v=a.i(34152);async function w(){let a=await (0,v.f)(d,{id:e.o});if(!a.page?.homePageFields)throw Error("The home page fields are missing in the CMS.");return(0,b.jsx)(u,{homePageData:a})}a.s(["default",0,w],50708)},26030,function(a){a.n(a.i(50708))}];

//# sourceMappingURL=app_0rgfyf4xjdny-._.js.map