package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Fastfood
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.QrCode2
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.outlined.Tune
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.KeyboardArrowUp
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.ComboCategory
import edu.utp.g1.cineplanetlima.model.ComboItem
import edu.utp.g1.cineplanetlima.model.DrinkFlavor
import edu.utp.g1.cineplanetlima.model.PopcornFlavor
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.theme.formatSoles
import edu.utp.g1.cineplanetlima.ui.components.ComboArtworkBox
import edu.utp.g1.cineplanetlima.ui.components.GoogleWalletPassCard

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun DulceriaScreen(
    vm: CineplanetViewModel,
    embeddedInBooking: Boolean = false
) {
    val expandedCategories = remember {
        mutableStateMapOf(
            ComboCategory.COMBOS to true,
            ComboCategory.PRIME to true,
            ComboCategory.CANCHITA to true,
            ComboCategory.SNACKS to true
        )
    }
    var customizingItem by remember { mutableStateOf<ComboItem?>(null) }
    var showCinemaMenu by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
    ) {
        if (!embeddedInBooking) {
            Column(modifier = Modifier.background(CineplanetColors.White)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box {
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { showCinemaMenu = true }
                                .padding(vertical = 2.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.LocationOn,
                                contentDescription = null,
                                tint = CineplanetColors.Crimson,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = vm.selectedCinema.shortName,
                                color = CineplanetColors.Navy,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black
                            )
                            Icon(
                                imageVector = Icons.Rounded.KeyboardArrowDown,
                                contentDescription = "Cambiar complejo",
                                tint = CineplanetColors.Navy,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        DropdownMenu(expanded = showCinemaMenu, onDismissRequest = { showCinemaMenu = false }) {
                            MockCatalog.cinemas.forEach { cine ->
                                DropdownMenuItem(
                                    text = {
                                        Text(
                                            cine.name,
                                            fontWeight = if (cine.id == vm.selectedCinema.id) FontWeight.Bold else FontWeight.Normal
                                        )
                                    },
                                    onClick = {
                                        vm.selectedCinema = cine
                                        showCinemaMenu = false
                                    }
                                )
                            }
                        }
                    }

                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .background(if (vm.totalComboCount > 0) CineplanetColors.Crimson else Color(0xFFB8C0CC))
                            .padding(horizontal = 13.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.ShoppingBag,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = formatSoles(vm.combosTotal),
                            color = Color.White,
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                }

                // Socio toggle + Retiro Express pill
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 16.dp, end = 16.dp, bottom = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Star,
                            contentDescription = null,
                            tint = CineplanetColors.BlueSocio,
                            modifier = Modifier.size(16.dp)
                        )
                        Text(
                            text = "Precios Socio",
                            color = CineplanetColors.Navy,
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Switch(
                            checked = vm.isSocioDiscountActive,
                            onCheckedChange = { vm.isSocioDiscountActive = it },
                            colors = SwitchDefaults.colors(checkedTrackColor = CineplanetColors.Crimson)
                        )
                    }

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .background(CineplanetColors.SuccessBg)
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "Retiro Express",
                            color = CineplanetColors.SuccessGreen,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                HorizontalDivider(color = CineplanetColors.Divider, thickness = 0.7.dp)

                // 2-step indicator strip
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(42.dp)
                        .background(Color(0xFFF8F9FB)),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Outlined.Fastfood, null, tint = CineplanetColors.Crimson, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(
                            text = if (vm.totalComboCount > 0) "${vm.totalComboCount} en bolsa" else "Elige combos",
                            color = CineplanetColors.Navy,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                    Box(modifier = Modifier.width(1.dp).height(22.dp).background(CineplanetColors.Divider))
                    Row(
                        modifier = Modifier.weight(1f),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Outlined.QrCode2, null, tint = CineplanetColors.TextMuted, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Retiro QR", color = CineplanetColors.TextMuted, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
                HorizontalDivider(color = CineplanetColors.Divider, thickness = 0.7.dp)
            }
        }

        // Scrollable Accordion Categories + 2-column HD Studio Product Cards
        LazyColumn(
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(12.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (embeddedInBooking) {
                item {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = CineplanetColors.White
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("Precios Socio Cineplanet", color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold)
                                Text("Recibirás un QR separado de Retiro Express", color = CineplanetColors.TextSecondary, fontSize = 11.5.sp)
                            }
                            Switch(
                                checked = vm.isSocioDiscountActive,
                                onCheckedChange = { vm.isSocioDiscountActive = it },
                                colors = SwitchDefaults.colors(checkedTrackColor = CineplanetColors.Crimson)
                            )
                        }
                    }
                }
            }

            ComboCategory.entries.forEach { category ->
                val catItems = MockCatalog.combos.filter { it.category == category }
                val catSelectedCount = catItems.sumOf { vm.quantityFor(it.id) }
                val isOpen = expandedCategories[category] == true

                item(key = "cat-${category.name}") {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { expandedCategories[category] = !isOpen },
                            shape = RoundedCornerShape(12.dp),
                            color = CineplanetColors.White,
                            shadowElevation = 1.dp
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 11.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(26.dp)
                                            .clip(CircleShape)
                                            .background(
                                                if (catSelectedCount > 0) CineplanetColors.Crimson
                                                else CineplanetColors.Navy.copy(alpha = 0.12f)
                                            ),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = (if (catSelectedCount > 0) catSelectedCount else catItems.size).toString(),
                                            color = if (catSelectedCount > 0) Color.White else CineplanetColors.Navy,
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.ExtraBold
                                        )
                                    }
                                    Text(
                                        text = category.label,
                                        color = CineplanetColors.Navy,
                                        fontSize = 15.5.sp,
                                        fontWeight = FontWeight.ExtraBold
                                    )
                                }
                                Icon(
                                    imageVector = if (isOpen) Icons.Rounded.KeyboardArrowUp else Icons.Rounded.KeyboardArrowDown,
                                    contentDescription = null,
                                    tint = CineplanetColors.Crimson
                                )
                            }
                        }

                        if (isOpen) {
                            catItems.chunked(2).forEach { pair ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    pair.forEach { item ->
                                        ComboProductCard(
                                            item = item,
                                            vm = vm,
                                            onCustomize = { customizingItem = item },
                                            modifier = Modifier.weight(1f)
                                        )
                                    }
                                    if (pair.size == 1) {
                                        Spacer(Modifier.weight(1f))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Sticky full-width Crimson CTA (when standalone Dulcería)
        if (!embeddedInBooking) {
            Surface(
                color = CineplanetColors.White,
                shadowElevation = 8.dp
            ) {
                Button(
                    onClick = { vm.confirmStandaloneDulceriaOrder() },
                    enabled = vm.totalComboCount > 0 && !vm.isProcessingPayment,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                        .height(50.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = CineplanetColors.Crimson,
                        disabledContainerColor = CineplanetColors.Navy.copy(alpha = 0.45f)
                    )
                ) {
                    if (vm.isProcessingPayment) {
                        CircularProgressIndicator(modifier = Modifier.size(20.dp), color = Color.White, strokeWidth = 2.dp)
                        Spacer(Modifier.width(10.dp))
                        Text("Procesando pago...", fontWeight = FontWeight.Bold)
                    } else {
                        Text(
                            text = if (vm.totalComboCount > 0)
                                "Pagar Dulcería · ${formatSoles(vm.combosTotal)}"
                            else "Agrega tus combos favoritos",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                    }
                }
            }
        }
    }

    // Flavor customization BottomSheet with HD product hero photo
    customizingItem?.let { item ->
        val current = vm.customizationFor(item.id)
        var pickedPopcorn by remember(item.id) { mutableStateOf(current.popcorn) }
        var pickedDrink by remember(item.id) { mutableStateOf(current.drink) }
        val activePrice = if (vm.isSocioDiscountActive) item.socioPrice else item.price

        ModalBottomSheet(
            onDismissRequest = { customizingItem = null },
            containerColor = CineplanetColors.White
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 6.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                ComboArtworkBox(
                    item = item,
                    height = 170.dp,
                    showBadge = true,
                    cornerRadius = 14.dp
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = item.name,
                        color = CineplanetColors.Navy,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        text = formatSoles(activePrice),
                        color = CineplanetColors.Crimson,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black
                    )
                }
                Text(item.description, color = CineplanetColors.TextSecondary, fontSize = 12.5.sp)

                if (item.customizablePopcorn) {
                    Text("Sabor de Canchita", color = CineplanetColors.Navy, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        PopcornFlavor.entries.forEach { flavor ->
                            val selected = pickedPopcorn == flavor
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) CineplanetColors.Crimson else CineplanetColors.Canvas)
                                    .clickable { pickedPopcorn = flavor }
                                    .padding(horizontal = 14.dp, vertical = 9.dp)
                            ) {
                                Text(
                                    text = flavor.label,
                                    color = if (selected) Color.White else CineplanetColors.Navy,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 13.sp
                                )
                            }
                        }
                    }
                }

                if (item.customizableDrink) {
                    Text("Elige tu Gaseosa 32 oz", color = CineplanetColors.Navy, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        DrinkFlavor.entries.forEach { drink ->
                            val selected = pickedDrink == drink
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) CineplanetColors.Navy else CineplanetColors.Canvas)
                                    .clickable { pickedDrink = drink }
                                    .padding(horizontal = 14.dp, vertical = 9.dp)
                            ) {
                                Text(
                                    text = drink.label,
                                    color = if (selected) Color.White else CineplanetColors.Navy,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 13.sp
                                )
                            }
                        }
                    }
                }

                Button(
                    onClick = {
                        vm.setCustomization(item.id, pickedPopcorn, pickedDrink)
                        if (vm.quantityFor(item.id) == 0) vm.updateCombo(item.id, 1)
                        customizingItem = null
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Crimson)
                ) {
                    Text("Guardar y agregar · ${formatSoles(activePrice)}", fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp)
                }
                Spacer(Modifier.height(14.dp))
            }
        }
    }

    // Standalone Dulcería Pass Issued Dialog
    vm.standaloneDulceriaPass?.let { pass ->
        AlertDialog(
            onDismissRequest = { vm.standaloneDulceriaPass = null },
            containerColor = CineplanetColors.Canvas,
            title = { Text("Pedido Dulcería Confirmado", color = CineplanetColors.Navy, fontWeight = FontWeight.ExtraBold) },
            text = { GoogleWalletPassCard(pass = pass) },
            confirmButton = {
                Button(
                    onClick = { vm.standaloneDulceriaPass = null },
                    colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Navy)
                ) {
                    Text("Listo")
                }
            }
        )
    }
}

@Composable
private fun ComboProductCard(
    item: ComboItem,
    vm: CineplanetViewModel,
    onCustomize: () -> Unit,
    modifier: Modifier = Modifier
) {
    val qty = vm.quantityFor(item.id)
    val unitPrice = if (vm.isSocioDiscountActive) item.socioPrice else item.price
    val custom = vm.customizationFor(item.id)
    val canCustomize = item.customizablePopcorn || item.customizableDrink
    val flavorText = when {
        item.customizablePopcorn && item.customizableDrink -> "${custom.popcorn.label} · ${custom.drink.label}"
        item.customizablePopcorn -> "Cancha: ${custom.popcorn.label}"
        else -> "Bebida: ${custom.drink.label}"
    }

    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(14.dp),
        color = CineplanetColors.White,
        shadowElevation = 2.dp,
        border = BorderStroke(
            width = if (qty > 0) 1.5.dp else 1.dp,
            color = if (qty > 0) CineplanetColors.Crimson.copy(alpha = 0.65f) else CineplanetColors.Divider
        )
    ) {
        Column {
            // Crisp edge-to-edge 4:3 HD studio photo stage
            ComboArtworkBox(
                item = item,
                showBadge = true,
                cornerRadius = 0.dp,
                modifier = Modifier.clickable(enabled = canCustomize, onClick = onCustomize)
            )

            HorizontalDivider(color = CineplanetColors.Divider.copy(alpha = 0.7f), thickness = 0.7.dp)

            Column(
                modifier = Modifier.padding(10.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(
                    text = item.name,
                    color = CineplanetColors.Navy,
                    fontSize = 13.5.sp,
                    fontWeight = FontWeight.ExtraBold,
                    minLines = 2,
                    maxLines = 2,
                    lineHeight = 16.sp,
                    overflow = TextOverflow.Ellipsis
                )

                Text(
                    text = item.itemsIncluded.joinToString(" · "),
                    color = CineplanetColors.TextMuted,
                    fontSize = 10.5.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                if (canCustomize) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(50))
                            .background(CineplanetColors.Crimson.copy(alpha = 0.08f))
                            .clickable(onClick = onCustomize)
                            .padding(horizontal = 8.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center
                    ) {
                        Icon(Icons.Outlined.Tune, null, tint = CineplanetColors.Crimson, modifier = Modifier.size(11.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = flavorText,
                            color = CineplanetColors.Crimson,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                } else {
                    Spacer(Modifier.height(22.dp))
                }

                // Price row with Socio strikethrough
                Row(
                    verticalAlignment = Alignment.Bottom,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Text(
                        text = formatSoles(unitPrice),
                        color = CineplanetColors.Navy,
                        fontSize = 15.5.sp,
                        fontWeight = FontWeight.Black
                    )
                    if (vm.isSocioDiscountActive) {
                        Text(
                            text = formatSoles(item.price),
                            color = CineplanetColors.TextMuted,
                            fontSize = 10.5.sp,
                            textDecoration = TextDecoration.LineThrough
                        )
                    }
                }

                // Modern Agregar CTA morphing into − qty + bar
                if (qty == 0) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(CineplanetColors.Crimson)
                            .clickable { vm.updateCombo(item.id, 1) }
                            .padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(Icons.Rounded.Add, null, tint = Color.White, modifier = Modifier.size(14.dp))
                            Text(
                                text = "Agregar",
                                color = Color.White,
                                fontSize = 12.5.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                } else {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(CineplanetColors.Navy)
                            .padding(horizontal = 4.dp, vertical = 3.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Box(
                            modifier = Modifier
                                .size(28.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .clickable { vm.updateCombo(item.id, -1) },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Rounded.Remove, "Quitar", tint = Color.White, modifier = Modifier.size(16.dp))
                        }
                        Text(
                            text = qty.toString(),
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black
                        )
                        Box(
                            modifier = Modifier
                                .size(28.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .clickable { vm.updateCombo(item.id, 1) },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Rounded.Add, "Agregar", tint = Color.White, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
    }
}
