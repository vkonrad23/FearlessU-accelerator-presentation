"""An original carved equestrian monument, facing the palace (+Y)."""
import math
from mathutils import Vector


def tube(batch, points, radii, material, sides=16):
    """Tapered sculptural forms with rings normal to their centerline."""
    vertices, faces = [], []
    pts = [Vector(p) for p in points]
    for j, p in enumerate(pts):
        tangent = (pts[min(j+1, len(pts)-1)] - pts[max(0, j-1)]).normalized()
        axis = Vector((1, 0, 0))
        if abs(tangent.dot(axis)) > .9:
            axis = Vector((0, 1, 0))
        u = tangent.cross(axis).normalized()
        v = tangent.cross(u).normalized()
        r = radii[j]
        a, b = (r, r) if isinstance(r, (float, int)) else r
        for i in range(sides):
            angle = math.tau*i/sides
            vertices.append(tuple(p + u*(a*math.cos(angle)) + v*(b*math.sin(angle))))
    for j in range(len(pts)-1):
        for i in range(sides):
            k=j*sides+i; q=j*sides+(i+1)%sides
            faces.append((k,q,q+sides,k+sides))
    faces.extend([tuple(reversed(range(sides))), tuple(range((len(pts)-1)*sides,len(pts)*sides))])
    batch.add(vertices, faces, material)


def equestrian(batch, coat, leather, gold, dark, skin, hair, cloak, bronze, steel):
    # Local coordinates are scaled to life size by the scene builder.
    marble, trim = coat, hair
    z=0
    def p(x,y,h): return (x,y,z+h)
    def oval(x,y,h,a,b,c,mat=marble):
        batch.ellipsoid(p(x,y,h),(a,b,c),mat,24,16)
    def form(points, radii, mat=marble, sides=20):
        tube(batch,[p(*v) for v in points],radii,mat,sides)

    # Saddle, reins and stirrup leathers fitted to the imported horse.
    oval(0,-.30,4.00,1.02,1.13,.19,leather)
    form([(-.87,.8,3.7),(0,1.85,3.5),(.87,.8,3.7)],[.09,.09,.09],gold,12)
    for s in (-1,1):
        form([(s*.36,2.77,4.60),(s*.63,2.00,4.23),(s*.71,1.13,4.42),
              (s*.88,.62,5.14)],[.045,.045,.045,.045],leather,12)
        form([(s*.92,-.65,4.05),(s*1.05,-.6,3.45),(s*1.08,.20,2.78)],
             [.055,.055,.055],leather,12)

    # Rider, leather skirt, bronze cuirass, head and laurel crown.
    oval(0,-.25,4.37,.64,.63,.47,leather)
    form([(0,-.28,4.47),(0,-.24,5.20),(0,-.22,5.78)],
         [(.53,.49),(.66,.51),(.78,.48)],bronze)
    oval(0,-.19,5.82,.76,.46,.36,bronze)
    form([(0,-.17,5.91),(0,-.14,6.19)],[.22,.21],skin)
    oval(0,-.10,6.55,.43,.42,.53,skin)
    oval(0,-.10,6.91,.46,.45,.26,trim)
    oval(0,.29,6.53,.14,.20,.14,skin)
    for s in (-1,1):
        oval(s*.42,-.10,6.53,.10,.12,.18,skin)
        oval(s*.18,.27,6.63,.095,.045,.052,dark)
        form([(s*.07,.29,6.72),(s*.26,.27,6.73)],[.045,.035],hair,12)
    oval(0,.27,6.34,.15,.035,.045,leather)
    # Nose bridge, cheekbones and curls catch the light in profile.
    oval(0,.30,6.59,.095,.14,.21,skin)
    for s in (-1,1):
        oval(s*.23,.22,6.48,.17,.10,.15,skin)
        oval(s*.37,-.12,6.42,.12,.16,.18,hair)
    for i in range(28):
        a=math.tau*i/28
        oval(.42*math.cos(a),-.13+.40*math.sin(a),6.92+.08*math.sin(3*a),.13,.13,.18,hair)
    for i in range(18):
        a=math.tau*i/18
        oval(.43*math.cos(a),-.10+.41*math.sin(a),6.85,.12,.12,.11,gold)
    for s in (-1,1):
        form([(s*.39,-.26,4.52),(s*.92,-.05,4.00),(s*1.06,.08,3.37),
              (s*1.10,.20,2.95)],[.30,.26,.18,.15],skin)
        oval(s*1.10,.34,2.89,.18,.36,.18,leather)
        form([(s*.66,-.18,5.78),(s*.91,.06,5.33),(s*.88,.54,5.13)],
             [.23,.19,.14],skin)
        oval(s*.88,.62,5.14,.16,.20,.17,skin)
    # Carved cloak folds descend behind the rider.
    vertices=[]; faces=[]
    for j in range(17):
        t=j/16
        for i in range(33):
            u=i/16-1
            vertices.append(p(u*(.68+.55*t),-.55-.55*t+.075*math.cos(u*25)*t,
                              5.89-1.8*t+.12*u*u*t))
            if i and j:
                k=j*33+i; faces.append((k-34,k-33,k,k-1))
    batch.add(vertices,faces,cloak)
    # A decorative sword held upright as a static sculptural attribute.
    form([(.87,.55,5.12),(.99,.62,5.63)],[.10,.10],trim,12)
    form([(.61,.62,5.64),(1.34,.62,5.64)],[.09,.09],gold,12)
    form([(.99,.62,5.65),(1.04,.62,6.22),(1.13,.62,7.30),(1.15,.62,7.54)],
         [(.11,.16),(.09,.14),(.05,.09),(.008,.008)],steel,8)
