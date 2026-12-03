package edu.utp.g1.cineplanetlima.data

import androidx.annotation.DrawableRes
import edu.utp.g1.cineplanetlima.R
import edu.utp.g1.cineplanetlima.model.CinemaComplex
import edu.utp.g1.cineplanetlima.model.CinemaFormat
import edu.utp.g1.cineplanetlima.model.ComboCategory
import edu.utp.g1.cineplanetlima.model.ComboItem
import edu.utp.g1.cineplanetlima.model.ComboVisualStyle
import edu.utp.g1.cineplanetlima.model.DateOption
import edu.utp.g1.cineplanetlima.model.HeroSlide
import edu.utp.g1.cineplanetlima.model.Movie
import edu.utp.g1.cineplanetlima.model.MovieBadge
import edu.utp.g1.cineplanetlima.model.MovieStatus
import edu.utp.g1.cineplanetlima.model.Showtime
import edu.utp.g1.cineplanetlima.model.SocioReward
import kotlin.math.roundToInt

object MockCatalog {
    val cities = listOf("Lima")
    val genres = listOf("Todos", "Acción", "Ciencia Ficción", "Drama", "Fantasía", "Terror", "Animación")

    val dates = listOf(
        DateOption("2026-11-25", "Hoy", "Hoy · Mié 25 Nov"),
        DateOption("2026-11-26", "Jue 26", "Jue 26 Nov (Estrenos)"),
        DateOption("2026-11-27", "Vie 27", "Vie 27 Nov"),
        DateOption("2026-12-01", "Mar 01", "Mar 01 Dic (Martes Loco)")
    )

    val cinemas = listOf(
        CinemaComplex(
            id = "cp-san-miguel",
            name = "CP San Miguel",
            shortName = "San Miguel",
            city = "Lima",
            district = "San Miguel",
            address = "Av. La Marina 2000, Plaza San Miguel",
            distanceKm = "1.4 km",
            telemetryCode = "CP-SanMiguel-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.XTREME, CinemaFormat.PRIME, CinemaFormat.INFINITY),
            screens = 14
        ),
        CinemaComplex(
            id = "cp-miraflores",
            name = "CP Alcázar (Miraflores)",
            shortName = "Alcázar",
            city = "Lima",
            district = "Miraflores",
            address = "Av. Santa Cruz 814, Miraflores",
            distanceKm = "3.2 km",
            telemetryCode = "CP-Miraflores-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.PRIME),
            screens = 9
        ),
        CinemaComplex(
            id = "cp-primavera",
            name = "CP Primavera",
            shortName = "Primavera",
            city = "Lima",
            district = "San Borja",
            address = "Av. Angamos Este 2681, Real Plaza Primavera",
            distanceKm = "4.1 km",
            telemetryCode = "CP-Primavera-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.XTREME),
            screens = 12
        ),
        CinemaComplex(
            id = "cp-salaverry",
            name = "CP Salaverry",
            shortName = "Salaverry",
            city = "Lima",
            district = "Jesús María",
            address = "Av. Salaverry 2370, Real Plaza Salaverry",
            distanceKm = "2.8 km",
            telemetryCode = "CP-Salaverry-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.PRIME, CinemaFormat.SCREENX, CinemaFormat.INFINITY),
            screens = 10
        ),
        CinemaComplex(
            id = "cp-san-borja",
            name = "CP La Rambla San Borja",
            shortName = "San Borja",
            city = "Lima",
            district = "San Borja",
            address = "Av. Javier Prado Este 2050, La Rambla",
            distanceKm = "4.6 km",
            telemetryCode = "CP-SanBorja-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.PRIME),
            screens = 11
        ),
        CinemaComplex(
            id = "cp-centro-civico",
            name = "CP Centro Cívico",
            shortName = "Centro Cívico",
            city = "Lima",
            district = "Cercado de Lima",
            address = "Av. Garcilaso de la Vega 1337, Real Plaza",
            distanceKm = "5.3 km",
            telemetryCode = "CP-CentroCivico-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3),
            screens = 8
        ),
        CinemaComplex(
            id = "cp-norte",
            name = "CP Norte",
            shortName = "CP Norte",
            city = "Lima",
            district = "Independencia",
            address = "Av. Alfredo Mendiola 3698, MegaPlaza",
            distanceKm = "8.7 km",
            telemetryCode = "CP-Norte-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.XTREME),
            screens = 13
        ),
        CinemaComplex(
            id = "cp-puruchuco",
            name = "CP Puruchuco",
            shortName = "Puruchuco",
            city = "Lima",
            district = "Ate",
            address = "Av. Nicolás Ayllón 4770, Real Plaza Puruchuco",
            distanceKm = "9.4 km",
            telemetryCode = "CP-Puruchuco-Lima",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.XTREME, CinemaFormat.SCREENX),
            screens = 12
        )
    )

    val movies = listOf(
        Movie(
            id = "mov-amanecer",
            title = "Los Juegos del Hambre: Amanecer en la Cosecha",
            subtitle = "El Quincuagésimo Vasallaje de los Veinticinco",
            status = MovieStatus.CARTELERA,
            badge = MovieBadge.ESTRENO,
            releaseDate = "19 Nov 2026",
            genre = "Ciencia Ficción · Acción",
            primaryGenre = "Ciencia Ficción",
            durationMin = 148,
            rating = "+14",
            director = "Francis Lawrence",
            synopsis = "Al amanecer de la cosecha de los quincuagésimos Juegos del Hambre, Haymitch Abernathy lucha por sobrevivir a una arena diseñada para quebrar la esperanza de Panem.",
            posterKey = "poster_amanecer_cosecha",
            formats = listOf(CinemaFormat.D2, CinemaFormat.XTREME, CinemaFormat.PRIME, CinemaFormat.SCREENX, CinemaFormat.INFINITY),
            languages = listOf("DOB", "SUB")
        ),
        Movie(
            id = "mov-gran-sangre",
            title = "La Gran Sangre: Ojo x Ojo",
            subtitle = "El regreso del escuadrón más icónico de Lima",
            status = MovieStatus.CARTELERA,
            badge = MovieBadge.ESTRENO,
            releaseDate = "19 Nov 2026",
            genre = "Acción · Thriller Peruano",
            primaryGenre = "Acción",
            durationMin = 118,
            rating = "+14",
            director = "Jorge Carmona",
            synopsis = "Dragón, Mandril y Tony Blades vuelven a reunirse veinte años después en las calles nocturnas de Lima para ejecutar una misión decisiva donde el honor y la lealtad están en juego.",
            posterKey = "poster_gran_sangre",
            formats = listOf(CinemaFormat.D2, CinemaFormat.XTREME, CinemaFormat.PRIME),
            languages = listOf("DOB")
        ),
        Movie(
            id = "mov-rocky",
            title = "Yo Soy Rocky",
            subtitle = "La historia detrás del guion que cambió el cine",
            status = MovieStatus.CARTELERA,
            badge = MovieBadge.ESTRENO,
            releaseDate = "19 Nov 2026",
            genre = "Drama · Biográfico",
            primaryGenre = "Drama",
            durationMin = 132,
            rating = "+14",
            director = "Peter Farrelly",
            synopsis = "Filadelfia, 1975. Un actor desconocido escribe en tres días un guion sobre un boxeador de barrio y se niega a venderlo a menos que le permitan protagonizarlo.",
            posterKey = "poster_yo_soy_rocky",
            formats = listOf(CinemaFormat.D2, CinemaFormat.PRIME),
            languages = listOf("SUB", "DOB")
        ),
        Movie(
            id = "mov-ebenezer",
            title = "Ebenezer: Los Fantasmas de la Navidad",
            subtitle = "Un viaje mágico por el Londres victoriano",
            status = MovieStatus.CARTELERA,
            badge = MovieBadge.ESTRENO,
            releaseDate = "12 Nov 2026",
            genre = "Fantasía · Familiar",
            primaryGenre = "Fantasía",
            durationMin = 114,
            rating = "APT",
            director = "Ti West",
            synopsis = "En una víspera navideña helada en Londres, Ebenezer Scrooge recibe la visita de tres espíritus luminosos que cambiarán su destino para siempre.",
            posterKey = "poster_ebenezer",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3, CinemaFormat.PRIME),
            languages = listOf("DOB", "SUB")
        ),
        Movie(
            id = "mov-godzilla",
            title = "Godzilla Minus Zero",
            subtitle = "El titán emerge del Pacífico",
            status = MovieStatus.CARTELERA,
            badge = MovieBadge.ESTRENO,
            releaseDate = "05 Nov 2026",
            genre = "Acción · Sci-Fi",
            primaryGenre = "Acción",
            durationMin = 129,
            rating = "+14",
            director = "Takashi Yamazaki",
            synopsis = "Una anomalía electromagnética en la fosa del Pacífico despierta una amenaza monumental en formatos XTREME, INFINITY y SCREENX.",
            posterKey = "poster_godzilla",
            formats = listOf(CinemaFormat.D2, CinemaFormat.XTREME, CinemaFormat.SCREENX, CinemaFormat.PRIME, CinemaFormat.INFINITY),
            languages = listOf("SUB", "DOB")
        ),
        Movie(
            id = "mov-clayface",
            title = "Clayface",
            subtitle = "Ningún rostro es permanente",
            status = MovieStatus.CARTELERA,
            badge = null,
            releaseDate = "12 Nov 2026",
            genre = "Terror Psicológico",
            primaryGenre = "Terror",
            durationMin = 116,
            rating = "+18",
            director = "James Watkins",
            synopsis = "Un actor de cine clásico recurre a un suero experimental que le permite moldear su propia carne como arcilla en una pesadilla noir bajo la lluvia.",
            posterKey = "poster_clayface",
            formats = listOf(CinemaFormat.D2, CinemaFormat.PRIME),
            languages = listOf("SUB", "DOB")
        ),
        Movie(
            id = "mov-coquito",
            title = "Coquito: La Película",
            subtitle = "El libro que enseñó a leer al Perú",
            status = MovieStatus.PROXIMOS,
            badge = MovieBadge.PREVENTA,
            releaseDate = "03 Dic 2026",
            genre = "Drama · Familiar Peruano",
            primaryGenre = "Drama",
            durationMin = 108,
            rating = "APT",
            director = "Ani Alva Helfer",
            synopsis = "Inspirada en la vida del maestro arequipeño Everardo Zapata Santillana, creador del entrañable libro Coquito que marcó a generaciones.",
            posterKey = "poster_coquito",
            formats = listOf(CinemaFormat.D2, CinemaFormat.PRIME),
            languages = listOf("DOB")
        ),
        Movie(
            id = "mov-hechizo",
            title = "Hechizo: Bienvenidos a Hexe",
            subtitle = "La magia despierta más allá de las nubes",
            status = MovieStatus.PROXIMOS,
            badge = MovieBadge.PROXIMO,
            releaseDate = "26 Nov 2026",
            genre = "Animación · Aventura",
            primaryGenre = "Animación",
            durationMin = 102,
            rating = "APT",
            director = "Kelsey Mann",
            synopsis = "Dos hermanos abren un portal hacia Hexe, un castillo de cristal flotante rodeado de luciérnagas doradas.",
            posterKey = "poster_hechizo",
            formats = listOf(CinemaFormat.D2, CinemaFormat.D3),
            languages = listOf("DOB")
        )
    )

    val heroSlides = listOf(
        HeroSlide(
            id = "hero-1",
            movieId = "mov-amanecer",
            title = "Amanecer en la Cosecha",
            subtitle = "Los Juegos del Hambre · Ya en cines de Lima",
            ctaLabel = "Mira el Trailer",
            imageKey = "poster_amanecer_cosecha"
        ),
        HeroSlide(
            id = "hero-2",
            movieId = "mov-gran-sangre",
            title = "La Gran Sangre",
            subtitle = "Ojo x Ojo · Orgullo Cine Peruano",
            ctaLabel = "Mira el Trailer",
            imageKey = "poster_gran_sangre"
        ),
        HeroSlide(
            id = "hero-3",
            movieId = "mov-godzilla",
            title = "Godzilla Minus Zero",
            subtitle = "Vívelo en XTREME & INFINITY",
            ctaLabel = "Mira el Trailer",
            imageKey = "poster_godzilla"
        )
    )

    val combos = listOf(
        ComboItem(
            id = "combo-2-ol",
            name = "Combo 2 Olé",
            category = ComboCategory.COMBOS,
            description = "El favorito para compartir en pareja: 1 Canchita Gigante (Dulce, Salada o Mixta) + 2 Bebidas Grandes 32 oz.",
            price = 42.50,
            socioPrice = 36.00,
            badge = "Más vendido",
            itemsIncluded = listOf("1 Canchita Gigante", "2 Bebidas 32 oz"),
            visual = ComboVisualStyle.COMBO2_MAGENTA,
            imageKey = "dulceria_combo_2",
            customizablePopcorn = true,
            customizableDrink = true
        ),
        ComboItem(
            id = "combo-1-ol",
            name = "Combo 1 Personal",
            category = ComboCategory.COMBOS,
            description = "Ideal para disfrutar tu estreno favorito: 1 Canchita Grande recién hecha + 1 Bebida Grande 32 oz a elección.",
            price = 29.00,
            socioPrice = 24.50,
            badge = null,
            itemsIncluded = listOf("1 Canchita Grande", "1 Bebida 32 oz"),
            visual = ComboVisualStyle.COMBO1_BLUE,
            imageKey = "dulceria_combo_1",
            customizablePopcorn = true,
            customizableDrink = true
        ),
        ComboItem(
            id = "combo-3-fam",
            name = "Combo Familiar 4",
            category = ComboCategory.COMBOS,
            description = "Para vivir la experiencia completa en familia: 2 Canchitas Gigantes + 4 Bebidas 22 oz + 1 Nachos con Queso.",
            price = 78.00,
            socioPrice = 67.50,
            badge = "Ahorra 15%",
            itemsIncluded = listOf("2 Canchitas Gigantes", "4 Bebidas 22 oz", "1 Nachos"),
            visual = ComboVisualStyle.COMBO3_GREEN,
            imageKey = "dulceria_combo_familiar",
            customizablePopcorn = true,
            customizableDrink = true
        ),
        ComboItem(
            id = "combo-prime-charrua",
            name = "Hot Dog Charrúa",
            category = ComboCategory.PRIME,
            description = "Lanzamiento gourmet de Salas Prime: pan brioche tostado, salchicha artesanal, queso derretido, chimichurri y papas al hilo.",
            price = 34.00,
            socioPrice = 29.00,
            badge = "Nuevo Prime",
            itemsIncluded = listOf("Hot Dog Charrúa", "Papas al hilo", "Salsas"),
            visual = ComboVisualStyle.PRIME_HOT_DOG,
            imageKey = "dulceria_hotdog_charrua",
            customizablePopcorn = false,
            customizableDrink = true
        ),
        ComboItem(
            id = "combo-prime-americano",
            name = "Hot Dog Americano",
            category = ComboCategory.PRIME,
            description = "Clásico americano con queso cheddar fundido, tocino ahumado crocante y salsa barbacoa servido directo en tu butaca Prime.",
            price = 34.00,
            socioPrice = 29.00,
            badge = "Nuevo Prime",
            itemsIncluded = listOf("Hot Dog Americano", "Cheddar & Tocino", "Bebida 22 oz"),
            visual = ComboVisualStyle.PRIME_HOT_DOG,
            imageKey = "dulceria_hotdog_americano",
            customizablePopcorn = false,
            customizableDrink = true
        ),
        ComboItem(
            id = "canchita-gigante",
            name = "Canchita Gigante Mixta",
            category = ComboCategory.CANCHITA,
            description = "Lo mejor de dos mundos en un solo balde: mitad dulce acaramelada recién hecha y mitad salada con mantequilla.",
            price = 25.00,
            socioPrice = 21.00,
            badge = null,
            itemsIncluded = listOf("1 Balde Gigante Mixto"),
            visual = ComboVisualStyle.POPCORN_BUCKET,
            imageKey = "dulceria_canchita_mixta",
            customizablePopcorn = true,
            customizableDrink = false
        ),
        ComboItem(
            id = "nachos-queso",
            name = "Nachos Doble Queso",
            category = ComboCategory.SNACKS,
            description = "Totopos crujientes de maíz acompañados de dos pocillos de salsa de queso cheddar tibio y rodajas de jalapeños.",
            price = 19.50,
            socioPrice = 16.50,
            badge = null,
            itemsIncluded = listOf("Totopos de maíz", "2 Salsas Cheddar"),
            visual = ComboVisualStyle.NACHOS,
            imageKey = "dulceria_nachos_queso",
            customizablePopcorn = false,
            customizableDrink = false
        ),
        ComboItem(
            id = "gaseosa-32oz",
            name = "Gaseosa Grande 32 oz",
            category = ComboCategory.SNACKS,
            description = "Inca Kola, Pepsi, Pepsi Zero, 7Up o Concordia bien helada. Opción Sin Azúcar disponible en todos los cines.",
            price = 13.50,
            socioPrice = 11.50,
            badge = null,
            itemsIncluded = listOf("1 Vaso 32 oz a elección"),
            visual = ComboVisualStyle.SODA_CUP,
            imageKey = "dulceria_bebida_grande",
            customizablePopcorn = false,
            customizableDrink = true
        )
    )

    val socioRewards = listOf(
        SocioReward("rew-cumple", "Entrada Cumpleaños 2D", "Beneficio gratuito Socio Clásico", 0, 21.50, "GRATIS"),
        SocioReward("rew-combo1", "Descuento Combo 1 OL", "Ahorra S/ 10.00 en Dulcería online", 150, 10.00, "150 PTS"),
        SocioReward("rew-entrada2d", "Entrada 2D Socio", "Bono S/ 15.00 en cualquier complejo Lima", 180, 15.00, "180 PTS"),
        SocioReward("rew-prime", "Upgrade Sala PRIME", "S/ 20.00 de descuento en butaca reclinable", 250, 20.00, "250 PTS")
    )

    fun showtimesFor(movie: Movie, cinema: CinemaComplex, dateOption: DateOption): List<Showtime> {
        data class Slot(val time: String, val fmt: CinemaFormat, val lang: String, val room: String, val price: Double, val avail: Int)
        val slots = listOf(
            Slot("14:20", CinemaFormat.D2, "DOB", "Sala 4", 21.50, 48),
            Slot("16:40", CinemaFormat.D2, "DOB", "Sala 4", 23.00, 32),
            Slot("18:20", CinemaFormat.XTREME, "SUB", "Sala XTREME 1", 32.00, 14),
            Slot("19:15", CinemaFormat.INFINITY, "SUB", "Sala INFINITY", 34.00, 26),
            Slot("19:45", CinemaFormat.D2, "SUB", "Sala 7", 24.50, 11),
            Slot("20:30", CinemaFormat.PRIME, "SUB", "Sala PRIME 2", 46.00, 9),
            Slot("21:50", CinemaFormat.D2, "DOB", "Sala 5", 24.50, 41)
        )
        val isMartes = dateOption.iso == "2026-12-01"
        return slots.mapIndexedNotNull { idx, slot ->
            val fmtOk = slot.fmt == CinemaFormat.D2 || (slot.fmt in movie.formats && slot.fmt in cinema.formats)
            val langOk = slot.lang in movie.languages
            if (!fmtOk || !langOk) return@mapIndexedNotNull null
            val price = if (isMartes) ((slot.price * 0.65) * 100.0).roundToInt() / 100.0 else slot.price
            Showtime(
                id = "${movie.id}-${cinema.id}-${dateOption.iso}-$idx",
                movieId = movie.id,
                cinemaId = cinema.id,
                dateLabel = dateOption.fullLabel,
                dateISO = dateOption.iso,
                time = slot.time,
                format = slot.fmt,
                language = slot.lang,
                room = slot.room,
                basePrice = price,
                seatsAvailable = slot.avail
            )
        }
    }

    @DrawableRes
    fun drawableResFor(key: String): Int = when (key) {
        "poster_amanecer_cosecha" -> R.drawable.poster_amanecer_cosecha
        "poster_gran_sangre" -> R.drawable.poster_gran_sangre
        "poster_yo_soy_rocky" -> R.drawable.poster_yo_soy_rocky
        "poster_ebenezer" -> R.drawable.poster_ebenezer
        "poster_godzilla" -> R.drawable.poster_godzilla
        "poster_clayface" -> R.drawable.poster_clayface
        "poster_coquito" -> R.drawable.poster_coquito
        "poster_hechizo" -> R.drawable.poster_hechizo
        "hero_salas_prime" -> R.drawable.hero_salas_prime
        "hero_blockbuster" -> R.drawable.hero_blockbuster
        "dulceria_combo_2" -> R.drawable.dulceria_combo_2
        "dulceria_combo_1" -> R.drawable.dulceria_combo_1
        "dulceria_hotdog_charrua" -> R.drawable.dulceria_hotdog_charrua
        "dulceria_hotdog_americano" -> R.drawable.dulceria_hotdog_americano
        "dulceria_canchita_mixta" -> R.drawable.dulceria_canchita_mixta
        "dulceria_nachos_queso" -> R.drawable.dulceria_nachos_queso
        "dulceria_combo_familiar" -> R.drawable.dulceria_combo_familiar
        "dulceria_bebida_grande" -> R.drawable.dulceria_bebida_grande
        else -> R.drawable.poster_amanecer_cosecha
    }
}
