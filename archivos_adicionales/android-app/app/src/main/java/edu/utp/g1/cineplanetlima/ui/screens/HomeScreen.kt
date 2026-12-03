package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.HeroSlide
import edu.utp.g1.cineplanetlima.model.MainTab
import edu.utp.g1.cineplanetlima.model.Movie
import edu.utp.g1.cineplanetlima.model.MovieStatus
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.ui.components.HDImage

@Composable
fun HomeScreen(
    vm: CineplanetViewModel,
    onOpenMovie: (Movie) -> Unit
) {
    val slides = MockCatalog.heroSlides
    val pagerState = rememberPagerState(pageCount = { slides.size })
    var trailerSlide by remember { mutableStateOf<HeroSlide?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .verticalScroll(rememberScrollState())
    ) {
        // Full-bleed vertical-tall Hero Carousel (matching official Cineplanet mobile home)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(475.dp)
        ) {
            HorizontalPager(
                state = pagerState,
                modifier = Modifier.fillMaxSize()
            ) { page ->
                val slide = slides[page]
                val movie = MockCatalog.movies.firstOrNull { it.id == slide.movieId }
                Box(modifier = Modifier.fillMaxSize()) {
                    HDImage(
                        resId = MockCatalog.drawableResFor(slide.imageKey),
                        contentDescription = slide.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                    // Deep cinematic bottom scrim
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(
                                        Color.Black.copy(alpha = 0.08f),
                                        Color.Transparent,
                                        Color(0xCC061630),
                                        Color(0xF5041024)
                                    )
                                )
                            )
                    )

                    // Top floating cinema pill
                    Row(
                        modifier = Modifier
                            .align(Alignment.TopStart)
                            .padding(14.dp)
                            .clip(RoundedCornerShape(50))
                            .background(Color.Black.copy(alpha = 0.52f))
                            .clickable { vm.selectedTab = MainTab.CINES }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.LocationOn,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = "${vm.selectedCinema.name} · ${vm.selectedCity}",
                            color = Color.White,
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }

                    // Bottom hero title + CTAs
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 34.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = slide.title,
                            color = Color.White,
                            fontSize = 26.sp,
                            fontWeight = FontWeight.Black,
                            lineHeight = 30.sp
                        )
                        Text(
                            text = slide.subtitle,
                            color = Color.White.copy(alpha = 0.88f),
                            fontSize = 13.5.sp,
                            fontWeight = FontWeight.Medium
                        )
                        Spacer(Modifier.height(4.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Button(
                                onClick = { trailerSlide = slide },
                                shape = RoundedCornerShape(50),
                                colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Crimson),
                                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.PlayArrow,
                                    contentDescription = null,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(4.dp))
                                Text(slide.ctaLabel, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            }

                            OutlinedButton(
                                onClick = { movie?.let(onOpenMovie) },
                                shape = RoundedCornerShape(50),
                                border = androidx.compose.foundation.BorderStroke(1.3.dp, Color.White.copy(alpha = 0.85f)),
                                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.ConfirmationNumber,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(Modifier.width(6.dp))
                                Text("Comprar", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            }
                        }
                    }
                }
            }

            // 3 horizontal pagination dashes (exact Cineplanet signature)
            Row(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                repeat(slides.size) { index ->
                    val active = pagerState.currentPage == index
                    Box(
                        modifier = Modifier
                            .width(if (active) 26.dp else 14.dp)
                            .height(4.dp)
                            .clip(CircleShape)
                            .background(if (active) CineplanetColors.CrimsonBright else Color.White.copy(alpha = 0.45f))
                    )
                }
            }
        }

        // Quick Strip: En Cartelera Lima
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 16.dp, bottom = 20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "En Cartelera · Lima",
                    color = CineplanetColors.Navy,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = "Ver todas >",
                    color = CineplanetColors.Crimson,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.clickable { vm.selectedTab = MainTab.PELICULAS }
                )
            }

            LazyRow(
                contentPadding = PaddingValues(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(MockCatalog.movies.filter { it.status == MovieStatus.CARTELERA }) { movie ->
                    Surface(
                        modifier = Modifier
                            .width(134.dp)
                            .clickable { onOpenMovie(movie) },
                        shape = RoundedCornerShape(14.dp),
                        color = CineplanetColors.White,
                        shadowElevation = 2.dp
                    ) {
                        Column {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(178.dp)
                            ) {
                                HDImage(
                                    resId = MockCatalog.drawableResFor(movie.posterKey),
                                    contentDescription = movie.title,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxSize()
                                )
                                movie.badge?.let { badge ->
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .background(CineplanetColors.Crimson)
                                            .padding(vertical = 3.dp),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = badge.label.uppercase(),
                                            color = Color.White,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Black,
                                            letterSpacing = 0.6.sp
                                        )
                                    }
                                }
                            }
                            Column(modifier = Modifier.padding(8.dp)) {
                                Text(
                                    text = movie.title,
                                    color = CineplanetColors.Navy,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                    lineHeight = 15.sp
                                )
                                Spacer(Modifier.height(2.dp))
                                Text(
                                    text = "${movie.durationMin} min · ${movie.rating}",
                                    color = CineplanetColors.TextMuted,
                                    fontSize = 10.5.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    trailerSlide?.let { slide ->
        val movie = MockCatalog.movies.firstOrNull { it.id == slide.movieId }
        AlertDialog(
            onDismissRequest = { trailerSlide = null },
            containerColor = CineplanetColors.White,
            title = {
                Text(
                    text = "HD Trailer · ${slide.title}",
                    color = CineplanetColors.Navy,
                    fontWeight = FontWeight.ExtraBold
                )
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(165.dp)
                            .clip(RoundedCornerShape(12.dp))
                    ) {
                        HDImage(
                            resId = MockCatalog.drawableResFor(slide.imageKey),
                            contentDescription = slide.title,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color.Black.copy(alpha = 0.35f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(54.dp)
                                    .clip(CircleShape)
                                    .background(CineplanetColors.Crimson),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Rounded.PlayArrow, null, tint = Color.White, modifier = Modifier.size(34.dp))
                            }
                        }
                    }
                    Text(
                        text = movie?.synopsis ?: slide.subtitle,
                        fontSize = 13.sp,
                        color = CineplanetColors.TextSecondary
                    )
                    movie?.let { m ->
                        Text(
                            text = "Estreno ${m.releaseDate} · Dir. ${m.director} · ${m.durationMin} min (${m.rating})",
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = CineplanetColors.Navy
                        )
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        trailerSlide = null
                        movie?.let(onOpenMovie)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Navy)
                ) {
                    Text("Ver horarios y comprar")
                }
            },
            dismissButton = {
                TextButton(onClick = { trailerSlide = null }) {
                    Text("Cerrar", color = CineplanetColors.TextSecondary)
                }
            }
        )
    }
}
