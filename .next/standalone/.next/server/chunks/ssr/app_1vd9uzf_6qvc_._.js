module.exports=[95079,a=>{a.v({articleCallout:"KsBHMa_articleCallout",articleCalloutText:"KsBHMa_articleCalloutText",articleCalloutTitle:"KsBHMa_articleCalloutTitle",articleContent:"KsBHMa_articleContent",articleLayout:"KsBHMa_articleLayout",moreArticles:"KsBHMa_moreArticles",moreArticlesLink:"KsBHMa_moreArticlesLink",moreArticlesList:"KsBHMa_moreArticlesList",moreArticlesTitle:"KsBHMa_moreArticlesTitle"})},28059,a=>{"use strict";var b=a.i(7997),c=a.i(4927);let d=c.f`
    query getInsightArticle($slug: ID!) {
        post(id: $slug, idType: SLUG) {
            id
            title
            excerpt(format: RENDERED)
            content(format: RENDERED)
            date
        }
        posts(first: 3) {
            nodes {
                id
                title
                link
            }
        }
    }
`;var e=a.i(87924),f=a.i(62039),g=a.i(8055),h=a.i(35418),i=a.i(76901),j=a.i(19530),k=a.i(95936),l=a.i(95079);function m({article:a,latestArticles:c}){let d=c.filter(b=>b.id!==a.id).slice(0,g.a),n=d.map(a=>(0,b.jsx)("li",{children:(0,b.jsxs)(k.default,{className:l.default.moreArticlesLink,href:(0,j.f)(a.link,"/insight"),children:[a.title," ",(0,b.jsx)("span",{"aria-hidden":"true",children:"→"})]})},a.id));return(0,b.jsxs)("main",{children:[(0,b.jsx)(e.f,{backLink:g.A,lead:a.excerpt&&(0,i.f)(a.excerpt),meta:`Insight \xb7 ${(0,h.f)(a.date||"")}`,title:a.title||""}),(0,b.jsxs)("div",{className:`${f.default.pageNarrowWrapper} ${l.default.articleLayout}`,children:[(0,b.jsx)("article",{className:l.default.articleContent,children:(0,i.f)(a.content)}),(0,b.jsxs)("section",{className:l.default.articleCallout,children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("h2",{className:l.default.articleCalloutTitle,children:"Want a second pair of eyes on your code?"}),(0,b.jsx)("p",{className:l.default.articleCalloutText,children:"We read it, rank the problems by risk and send you a written report."})]}),(0,b.jsx)(k.default,{className:f.default.primaryButton,href:g.E.link,children:g.E.title})]}),d.length>0&&(0,b.jsxs)("nav",{"aria-label":"More articles",className:l.default.moreArticles,children:[(0,b.jsx)("h2",{className:l.default.moreArticlesTitle,children:"More from Insight"}),(0,b.jsx)("ul",{className:l.default.moreArticlesList,children:n})]})]})]})}var n=a.i(34152);a.i(70396);var o=a.i(73727);async function p({params:a}){let{articleSlug:c}=await a,e=await (0,n.f)(d,{slug:c});return e.post||(0,o.notFound)(),(0,b.jsx)(m,{article:e.post,latestArticles:e.posts?.nodes||[]})}a.s(["default",0,p],28059)},25081,function(a){a.n(a.i(28059))}];

//# sourceMappingURL=app_1vd9uzf_6qvc_._.js.map