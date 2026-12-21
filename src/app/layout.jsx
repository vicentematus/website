import {Analytics} from "@vercel/analytics/next";
import {person, url} from './profile';
import './style.css';
import '../room/room.css';

const title = 'Vicente Matus';
const description = 'Vicente is a technologist who loves analog photography and hip hop culture.';
const images = [{url:'/vicente-matus-psynergy.png',width:1200,height:630,alt:'Vicente Matus beside a pixel art portrait on a navy Psynergy Stone background'}];

export const metadata = {
  icons:{icon:'/room/art/book.gif'},
  metadataBase:new URL(url), title, description,
  alternates:{canonical:url, types:{'text/markdown':'/llms.txt'}},
  openGraph:{type:'profile',url,title,description,images},
  twitter:{card:'summary_large_image',title,description,images}
};

export default function Layout({children}) {
  return <html lang="en">
    <head>
      <link rel="stylesheet" href="/css/fonts/golden-sun-stylesheet.css"/>
    </head>
    <body>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(person).replace(/</g,'\\u003c')}}/>
      {children}
      {process.env.VERCEL === "1" && <Analytics/>}
    </body>
  </html>;
}
