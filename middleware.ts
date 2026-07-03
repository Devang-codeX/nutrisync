import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          request.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  // Refresh session if expired
  const { data: { session } } = await supabase.auth.getSession();

  const path = request.nextUrl.pathname;

  // Public routes - no auth required
  const publicRoutes = ['/login', '/signup', '/invite'];
  const isPublicRoute = publicRoutes.some(route => path.startsWith(route));

  if (!session && !isPublicRoute) {
    // Redirect to login if not authenticated
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (session) {
    const userRole = session.user.user_metadata.role as string;
    const companyId = session.user.user_metadata.company_id as string;

    // Redirect based on role if accessing wrong route
    if (path.startsWith('/dashboard') && userRole !== 'employee') {
      if (userRole === 'hr') {
        return NextResponse.redirect(new URL('/hr/dashboard', request.url));
      }
      if (userRole === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    }

    if (path.startsWith('/hr') && userRole !== 'hr') {
      if (userRole === 'employee') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (userRole === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    }

    if (path.startsWith('/admin') && userRole !== 'admin') {
      if (userRole === 'employee') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (userRole === 'hr') {
        return NextResponse.redirect(new URL('/hr/dashboard', request.url));
      }
    }

    // If authenticated user tries to access login/signup, redirect to their dashboard
    if (isPublicRoute) {
      if (userRole === 'employee') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (userRole === 'hr') {
        return NextResponse.redirect(new URL('/hr/dashboard', request.url));
      }
      if (userRole === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
