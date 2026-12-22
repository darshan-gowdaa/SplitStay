import { Button } from '../design-system/components/Button.jsx';
import { toggleTheme } from '../design-system/tokens/theme.js';


import '@fontsource-variable/roboto-flex'
import 'material-symbols/rounded.css'
import {BrowserRouter,Link,useNavigate,useLocation} from 'react-router'
import {QueryClient,QueryClientProvider,useQuery,useMutation} from '@tanstack/react-query'
import {Account} from '../features/auth/Account.jsx'
import {House} from '../features/household/House.jsx'
import {api} from '../lib/http.js'
const client=new QueryClient({defaultOptions:{queries:{retry:false,refetchInterval:15000}}})
export function App(){return <BrowserRouter><QueryClientProvider client={client}><Screen/></QueryClientProvider></BrowserRouter>}
function Screen(){
const navigate=useNavigate()
const {pathname}=useLocation()
const id=pathname.split('/')[2]
const userQuery=useQuery({queryKey:['me'],queryFn:()=>api('auth/me')})
const user=userQuery.data
const path='households/'+id
const flatQuery=useQuery({queryKey:[path],queryFn:()=>api(path),enabled:!!user&&!!id})
const flat=flatQuery.data
const mutation=useMutation({mutationFn:({path,data,method})=>api(path,data,method),onSuccess:async(result,{path,done})=>{
if(path==='auth/logout'){client.clear();navigate('/');return}
await client.invalidateQueries()
if(result.id)navigate('/flat/'+result.id)
else if(path.startsWith('auth/'))navigate('/')
done?.()
}})
const props={user,run:mutation.mutate,busy:mutation.isPending}
const error=mutation.error||userQuery.error||flatQuery.error
return <main className="shell"><header><Link to="/">SplitStay</Link><Button variant="tonal" onClick={toggleTheme} aria-label="Switch theme">◐</Button>{user&&<Button variant="outlined" onClick={()=>mutation.mutate({path:'auth/logout',data:{}})}>Log out</Button>}</header>
{error&&<p role="alert">{error.message}</p>}
{userQuery.isPending||flatQuery.isFetching&&!flat?<progress aria-label="Loading"/>:!user?<><Account key={pathname} register={pathname!='/login'} {...props}/><Link to={pathname==='/login'?'/':'/login'}>{pathname==='/login'?'Create account':'Already registered? Log in'}</Link></>:!id?<House {...props}/>:flat&&<>
<h1>{flat.name}</h1>
{flat.members.map(m=><p key={m.uid}>{m.name} · {m.role}</p>)}
{flat.members[0].uid===user.id&&<Button onClick={()=>mutation.mutate({path:path+'/invites',data:{}})}>New invite</Button>}
{mutation.data?.code&&<p>Valid for 24 hours <code>{mutation.data.code}</code></p>}
</>}
</main>
}

