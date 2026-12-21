import {Analytics} from "@vercel/analytics/next";
import {person, url} from './profile';
import './style.css';
import '../room/room.css';

const title = 'Vicente Matus · Founding Engineer at Puente OS';
const description = 'I’m Vicente Matus, founding engineer at Puente OS. Explore my work at Skip and MACH and learn about Chile’s largest hackathon.';
const images = [{url:'/casa/social.jpg',width:960,height:640,alt:'Casa de Vicente, a pixel art room'}];

export const metadata = {
  icons:{icon:'/casa/art/book.gif'},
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
