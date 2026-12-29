module.exports=[22491,a=>{a.v({className:"JA-K4W_className",variable:"JA-K4W_variable"})},42798,a=>{a.v({footer:"_5K0E9a_footer",footerContent:"_5K0E9a_footerContent",footerLink:"_5K0E9a_footerLink",footerLinks:"_5K0E9a_footerLinks",footerLinksSeparator:"_5K0E9a_footerLinksSeparator",footerLogo:"_5K0E9a_footerLogo",footerLogoIcon:"_5K0E9a_footerLogoIcon"})},54824,a=>{"use strict";let b=(0,a.i(11857).registerClientReference)(function(){throw Error("Attempted to call the default export of [project]/app/components/header/Header.tsx from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/app/components/header/Header.tsx","default");a.s(["default",0,b])},6596,a=>{"use strict";var b=a.i(54824);a.n(b)},33290,a=>{"use strict";var b=a.i(7997),c=a.i(62039),d=a.i(8055),e=a.i(9573),f=a.i(95936),g=a.i(42798);function h({menuLinks:a}){let i=a.map((a,c)=>(0,b.jsxs)("li",{children:[c>0&&(0,b.jsx)("span",{"aria-hidden":"true",className:g.default.footerLinksSeparator,children:"·"}),(0,b.jsx)(f.default,{className:g.default.footerLink,href:a.link,children:a.title})]},a.id));return(0,b.jsx)("footer",{className:g.default.footer,children:(0,b.jsxs)("div",{className:`${c.default.pageWideWrapper} ${g.default.footerContent}`,children:[(0,b.jsxs)("div",{className:g.default.footerLogo,children:[(0,b.jsx)(e.f,{className:g.default.footerLogoIcon}),(0,b.jsx)("span",{children:d.M})]}),(0,b.jsx)("nav",{"aria-label":"Footer",children:(0,b.jsx)("ul",{className:g.default.footerLinks,children:i})})]})})}var i=a.i(6596),j=a.i(19530),k=a.i(34152),l=a.i(4927);let m=l.f`
    query getMenuPages {
        pages {
            nodes {
                id
                title
                link
                pageFields {
                    heroEyebrow
                    addToMainMenu
                    menuOrder
                }
            }
        }
    }
`,n=async()=>{let a=await (0,k.f)(m);return(a.pages?.nodes||[]).filter(a=>a.link&&a.pageFields?.addToMainMenu).sort((a,b)=>(a.pageFields?.menuOrder||0)-(b.pageFields?.menuOrder||0)).map(a=>({id:a.id,link:(0,j.f)(a.link),title:a.pageFields?.heroEyebrow||a.title||""}))};var o=a.i(22491);let p={className:o.default.className,style:{fontFamily:"'Manrope', 'Manrope Fallback'",fontStyle:"normal"}};null!=o.default.variable&&(p.variable=o.default.variable);let q={title:d.M};async function r({children:a}){let c=await n();return(0,b.jsx)("html",{className:p.variable,lang:"en",children:(0,b.jsxs)("body",{children:[(0,b.jsx)(i.default,{menuLinks:c}),a,(0,b.jsx)(h,{menuLinks:c})]})})}a.s(["default",0,r,"metadata",0,q,"revalidate",0,60],33290)},70864,function(a){a.n(a.i(33290))}];

//# sourceMappingURL=%5Broot-of-the-server%5D__1i-0p196esshg._.js.map